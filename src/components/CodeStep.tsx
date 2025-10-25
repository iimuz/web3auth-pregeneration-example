import { useState } from 'react';
import { createWalletClient, custom } from 'viem';
import { sepolia } from 'viem/chains';
import { web3auth, clientId } from '../config/web3auth';

type CodeStepProps = {
  email: string;
  trackingId: string;
  onSuccess: (address: string, idToken: string) => void;
  onBack: () => void;
};

export const CodeStep = ({
  email,
  trackingId,
  onSuccess,
  onBack,
}: CodeStepProps) => {
  const [verificationCode, setVerificationCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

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

      // Decode JWT to get the correct verifier ID
      const jwtPayload = JSON.parse(atob(token.split('.')[1]));
      console.log('JWT payload:', jwtPayload);

      const verifierId = jwtPayload.email || email;
      console.log('Using verifierId:', verifierId);

      // Connect with Web3Auth
      await web3auth.connect({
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
        console.log('Connected! Address:', userAddress);
        onSuccess(userAddress, token);
      }
    } catch (err) {
      console.error('Verify code error:', err);
      setError(err instanceof Error ? err.message : 'Failed to verify code');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <h1 className="title">Web3Auth - Email Verification</h1>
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
        <button onClick={onBack} className="card">
          Back
        </button>
        {error && <div className="error">{error}</div>}
      </div>
    </div>
  );
};
