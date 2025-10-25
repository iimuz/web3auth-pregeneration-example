import { useState } from 'react';
import { createWalletClient, custom, verifyMessage } from 'viem';
import { sepolia } from 'viem/chains';
import { web3auth } from '../config/web3auth';

type ConnectedStepProps = {
  address: string;
  email: string;
  idToken: string;
  onLogout: () => void;
};

export const ConnectedStep = ({
  address,
  email,
  idToken,
  onLogout,
}: ConnectedStepProps) => {
  const [signature, setSignature] = useState('');
  const [signatureVerified, setSignatureVerified] = useState<string | null>(
    null,
  );
  const [error, setError] = useState('');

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

      const sig = await walletClient.signMessage({
        account,
        message,
      });
      setSignature(sig);
      console.log('Signature:', sig);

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

  const handleLogout = async () => {
    await web3auth.logout();
    console.log('Logged out');
    onLogout();
  };

  const uiConsole = (...args: unknown[]): void => {
    const el = document.querySelector('#console>p');
    if (el) {
      el.innerHTML = JSON.stringify(args || {}, null, 2);
      console.log(...args);
    }
  };

  return (
    <div className="container">
      <h1 className="title">Web3Auth - Connected</h1>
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
        {error && <div className="error">{error}</div>}
        <button onClick={handleLogout} className="card">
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
};
