type CodeFormProps = {
  email: string;
  verificationCode: string;
  setVerificationCode: (code: string) => void;
  loading: boolean;
  error: string;
  onVerifyCode: () => void;
  onBack: () => void;
};

export const CodeForm = ({
  email,
  verificationCode,
  setVerificationCode,
  loading,
  error,
  onVerifyCode,
  onBack,
}: CodeFormProps) => {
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
          onClick={onVerifyCode}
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
