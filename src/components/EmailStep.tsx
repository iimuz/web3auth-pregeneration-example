import { useState } from 'react';
import { clientId } from '../config/web3auth';

type EmailStepProps = {
  onSuccess: (email: string, trackingId: string) => void;
};

export const EmailStep = ({ onSuccess }: EmailStepProps) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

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

      const trackingId = data.data?.trackingId || '';
      console.log('Verification code sent');
      onSuccess(email, trackingId);
    } catch (err) {
      console.error('Send verification error:', err);
      setError(
        err instanceof Error ? err.message : 'Failed to send verification code',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <h1 className="title">Web3Auth - Email Login</h1>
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
