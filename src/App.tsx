import './App.css';

import { useWeb3Auth } from './hooks/useWeb3Auth';
import { EmailForm } from './components/EmailForm';
import { CodeForm } from './components/CodeForm';
import { ConnectedView } from './components/ConnectedView';

const App = () => {
  const {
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
    sendVerificationCode,
    verifyCode,
    signMessage,
    logout,
    uiConsole,
  } = useWeb3Auth();

  if (step === 'connected') {
    return (
      <ConnectedView
        address={address}
        email={email}
        signature={signature}
        signatureVerified={signatureVerified}
        idToken={idToken}
        onSignMessage={signMessage}
        onLogout={logout}
        uiConsole={uiConsole}
      />
    );
  }

  if (step === 'code') {
    return (
      <CodeForm
        email={email}
        verificationCode={verificationCode}
        setVerificationCode={setVerificationCode}
        loading={loading}
        error={error}
        onVerifyCode={verifyCode}
        onBack={() => setStep('email')}
      />
    );
  }

  return (
    <EmailForm
      email={email}
      setEmail={setEmail}
      loading={loading}
      error={error}
      onSendCode={sendVerificationCode}
    />
  );
};

export default App;
