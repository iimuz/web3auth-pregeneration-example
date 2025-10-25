type EmailFormProps = {
  email: string;
  setEmail: (email: string) => void;
  loading: boolean;
  error: string;
  onSendCode: () => void;
};

export const EmailForm = ({
  email,
  setEmail,
  loading,
  error,
  onSendCode,
}: EmailFormProps) => {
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
          onClick={onSendCode}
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
