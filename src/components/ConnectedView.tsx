type ConnectedViewProps = {
  address: string;
  email: string;
  signature: string;
  signatureVerified: string | null;
  idToken: string;
  onSignMessage: () => void;
  onLogout: () => void;
  uiConsole: (...args: unknown[]) => void;
};

export const ConnectedView = ({
  address,
  email,
  signature,
  signatureVerified,
  idToken,
  onSignMessage,
  onLogout,
  uiConsole,
}: ConnectedViewProps) => {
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
        <button onClick={onSignMessage} className="card">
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
        <button onClick={onLogout} className="card">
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
