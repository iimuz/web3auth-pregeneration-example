import './App.css';

import { Web3Auth } from '@web3auth/single-factor-auth';
import { EthereumPrivateKeyProvider } from '@web3auth/ethereum-provider';
import { CHAIN_NAMESPACES } from '@web3auth/base';
import { useEffect, useState } from 'react';
import { createWalletClient, custom, verifyMessage } from 'viem';
import { sepolia } from 'viem/chains';

const clientId = import.meta.env.WEB3AUTH_CLIENT_ID;
if (!clientId) {
  throw new Error(
    'WEB3AUTH_CLIENT_ID is not defined. Please set it in your .env file.',
  );
}

const chainConfig = {
  chainNamespace: CHAIN_NAMESPACES.EIP155,
  chainId: '0xaa36a7', // Sepolia testnet
  rpcTarget: 'https://ethereum-sepolia-rpc.publicnode.com',
  displayName: 'Ethereum Sepolia Testnet',
  blockExplorerUrl: 'https://sepolia.etherscan.io',
  ticker: 'ETH',
  tickerName: 'Ethereum',
  logo: 'https://cryptologos.cc/logos/ethereum-eth-logo.png',
};

const privateKeyProvider = new EthereumPrivateKeyProvider({
  config: { chainConfig },
});

const web3auth = new Web3Auth({
  clientId,
  web3AuthNetwork: 'sapphire_devnet',
  privateKeyProvider,
});

const App = () => {
  const [email, setEmail] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'email' | 'code' | 'connected'>('email');
  const [error, setError] = useState('');
  const [idToken, setIdToken] = useState('');
  const [trackingId, setTrackingId] = useState('');
  const [signature, setSignature] = useState('');
  const [signatureVerified, setSignatureVerified] = useState<string | null>(null);

  useEffect(() => {
    const init = async () => {
      try {
        await web3auth.init();
        console.log('Web3Auth SFA initialized');
      } catch (error) {
        console.error('Init error:', error);
        setError('Failed to initialize Web3Auth');
      }
    };
    init();
  }, []);

  const sendVerificationCode = async () => {
    setLoading(true);
    setError('');
    try {
      // Call passwordless API to send verification code
      const payload = {
        client_id: clientId,
        web3auth_client_id: clientId,
        connection: 'email',
        login_hint: email,
        network: 'sapphire_devnet',
        flow_type: 'code',
        version: 'web3auth-10',
      };

      console.log('Sending payload:', payload);

      const response = await fetch(
        'https://api.web3auth.io/passwordless-service/api/v3/auth/passwordless/start',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        },
      );

      const data = await response.json();
      console.log('Response:', data);

      if (!response.ok || !data.success) {
        const errorMsg = data.error || data.message || JSON.stringify(data);
        throw new Error(`Failed to send verification code: ${errorMsg}`);
      }

      // Save tracking_id for verification
      if (data.data?.trackingId) {
        setTrackingId(data.data.trackingId);
      }

      setStep('code');
      console.log('Verification code sent');
    } catch (err) {
      console.error('Send verification error:', err);
      setError(
        err instanceof Error ? err.message : 'Failed to send verification code',
      );
    } finally {
      setLoading(false);
    }
  };

  const verifyCode = async () => {
    setLoading(true);
    setError('');
    try {
      // Call passwordless API to verify code and get ID token
      const payload = {
        client_id: clientId,
        login_hint: email,
        code: verificationCode,
        connection: 'email',
        tracking_id: trackingId,
        network: 'sapphire_devnet',
        flow_type: 'code',
        version: 'web3auth-10',
      };

      console.log('Verify payload:', payload);

      const response = await fetch(
        'https://api.web3auth.io/passwordless-service/api/v3/auth/passwordless/verify',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        },
      );

      const data = await response.json();
      console.log('Verify response:', data);

      if (!response.ok || !data.success) {
        const errorMsg = data.error || data.message || JSON.stringify(data);
        throw new Error(`Invalid verification code: ${errorMsg}`);
      }

      const token = data.id_token;
      setIdToken(token);

      // Decode JWT to get the correct verifier ID
      const jwtPayload = JSON.parse(atob(token.split('.')[1]));
      console.log('JWT payload:', jwtPayload);

      // Use email from JWT as verifierId
      const verifierId = jwtPayload.email || email;
      console.log('Using verifierId:', verifierId);

      // Connect with SFA
      await web3auth.connect({
        // verifier: 'web3auth-auth0-email-passwordless-sapphire-devnet',
        verifier: 'test-project-email',
        verifierId: verifierId,
        idToken: token,
      });

      // Get address
      if (web3auth.provider) {
        const walletClient = createWalletClient({
          chain: sepolia,
          transport: custom(web3auth.provider),
        });
        const addresses = await walletClient.getAddresses();
        const userAddress = addresses[0];
        setAddress(userAddress);
        setStep('connected');
        console.log('Connected! Address:', userAddress);
      }
    } catch (err) {
      console.error('Verify code error:', err);
      setError(err instanceof Error ? err.message : 'Failed to verify code');
    } finally {
      setLoading(false);
    }
  };

  const signMessage = async () => {
    try {
      if (!web3auth.provider) {
        throw new Error('Provider not available');
      }

      const message = 'Hello from Web3Auth!';
      const walletClient = createWalletClient({
        chain: sepolia,
        transport: custom(web3auth.provider),
      });

      const addresses = await walletClient.getAddresses();
      const account = addresses[0];

      // Sign the message
      const sig = await walletClient.signMessage({
        account,
        message,
      });
      setSignature(sig);
      console.log('Signature:', sig);

      // Verify the signature
      const recoveredAddress = await verifyMessage({
        address: account,
        message,
        signature: sig,
      });
      setSignatureVerified(account);
      console.log('Recovered address:', recoveredAddress);
      console.log('Current address:', address);
      console.log('Match:', recoveredAddress);
    } catch (err) {
      console.error('Sign message error:', err);
      setError(err instanceof Error ? err.message : 'Failed to sign message');
    }
  };

  const logout = async () => {
    await web3auth.logout();
    setAddress('');
    setEmail('');
    setVerificationCode('');
    setIdToken('');
    setSignature('');
    setSignatureVerified(null);
    setStep('email');
    console.log('Logged out');
  };

  const uiConsole = (...args: unknown[]): void => {
    const el = document.querySelector('#console>p');
    if (el) {
      el.innerHTML = JSON.stringify(args || {}, null, 2);
      console.log(...args);
    }
  };

  if (step === 'connected') {
    return (
      <div className="container">
        <h1 className="title">Web3Auth SFA - Connected</h1>
        <div className="grid">
          <div>
            <h3>Wallet Address</h3>
            <p style={{ wordBreak: 'break-all' }}>{address}</p>
          </div>
          <div>
            <h3>Email</h3>
            <p>{email}</p>
          </div>
          <button onClick={signMessage} className="card">
            Sign Message
          </button>
          {signature && (
            <div>
              <h3>Signature</h3>
              <p style={{ wordBreak: 'break-all', fontSize: '12px' }}>
                {signature}
              </p>
            </div>
          )}
          {signatureVerified && (
            <div>
              <h3>Signature Verification</h3>
              <p style={{ wordBreak: 'break-all' }}>
                Recovered Address: {signatureVerified}
              </p>
              <p>
                Match:{' '}
                {signatureVerified.toLowerCase() === address.toLowerCase()
                  ? '✅ Verified'
                  : '❌ Mismatch'}
              </p>
            </div>
          )}
          <button onClick={logout} className="card">
            Logout
          </button>
          <button
            onClick={() => uiConsole({ address, email, idToken })}
            className="card"
          >
            Show Details in Console
          </button>
        </div>
        <div id="console" style={{ whiteSpace: 'pre-line' }}>
          <p style={{ whiteSpace: 'pre-line' }}></p>
        </div>
      </div>
    );
  }

  if (step === 'code') {
    return (
      <div className="container">
        <h1 className="title">Web3Auth SFA - Email Verification</h1>
        <div className="grid">
          <p>Verification code sent to: {email}</p>
          <input
            type="text"
            placeholder="Enter 6-digit code"
            value={verificationCode}
            onChange={(e) => setVerificationCode(e.target.value)}
            style={{ padding: '10px', fontSize: '16px' }}
          />
          <button
            onClick={verifyCode}
            disabled={loading || !verificationCode}
            className="card"
          >
            {loading ? 'Verifying...' : 'Verify Code'}
          </button>
          <button onClick={() => setStep('email')} className="card">
            Back
          </button>
          {error && <div className="error">{error}</div>}
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <h1 className="title">Web3Auth SFA - Email Login</h1>
      <div className="grid">
        <input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{ padding: '10px', fontSize: '16px' }}
        />
        <button
          onClick={sendVerificationCode}
          disabled={loading || !email}
          className="card"
        >
          {loading ? 'Sending...' : 'Send Verification Code'}
        </button>
        {error && <div className="error">{error}</div>}
      </div>
    </div>
  );
};

export default App;
