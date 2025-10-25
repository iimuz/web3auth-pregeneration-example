import { useEffect, useState } from 'react';
import { createWalletClient, custom, verifyMessage } from 'viem';
import { sepolia } from 'viem/chains';
import { web3auth, clientId } from '../config/web3auth';

export type AuthStep = 'email' | 'code' | 'connected';

export const useWeb3Auth = () => {
  const [email, setEmail] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<AuthStep>('email');
  const [error, setError] = useState('');
  const [idToken, setIdToken] = useState('');
  const [trackingId, setTrackingId] = useState('');
  const [signature, setSignature] = useState('');
  const [signatureVerified, setSignatureVerified] = useState<string | null>(
    null,
  );

  useEffect(() => {
    const init = async () => {
      try {
        await web3auth.init();
        console.log('Web3Auth initialized');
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

      const jwtPayload = JSON.parse(atob(token.split('.')[1]));
      console.log('JWT payload:', jwtPayload);

      const verifierId = jwtPayload.email || email;
      console.log('Using verifierId:', verifierId);

      await web3auth.connect({
        verifier: 'test-project-email',
        verifierId: verifierId,
        idToken: token,
      });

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

  return {
    // State
    email,
    setEmail,
    verificationCode,
    setVerificationCode,
    address,
    loading,
    step,
    setStep,
    error,
    idToken,
    signature,
    signatureVerified,

    // Actions
    sendVerificationCode,
    verifyCode,
    signMessage,
    logout,
    uiConsole,
  };
};
