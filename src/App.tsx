import './App.css';

import { useEffect, useState } from 'react';
import { web3auth } from './config/web3auth';
import { EmailStep } from './components/EmailStep';
import { CodeStep } from './components/CodeStep';
import { ConnectedStep } from './components/ConnectedStep';

type Step = 'email' | 'code' | 'connected';

const App = () => {
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [trackingId, setTrackingId] = useState('');
  const [address, setAddress] = useState('');
  const [idToken, setIdToken] = useState('');

  useEffect(() => {
    const init = async () => {
      try {
        await web3auth.init();
        console.log('Web3Auth initialized');
      } catch (error) {
        console.error('Init error:', error);
      }
    };
    init();
  }, []);

  const handleEmailSuccess = (emailValue: string, trackingIdValue: string) => {
    setEmail(emailValue);
    setTrackingId(trackingIdValue);
    setStep('code');
  };

  const handleCodeSuccess = (addressValue: string, token: string) => {
    setAddress(addressValue);
    setIdToken(token);
    setStep('connected');
  };

  const handleLogout = () => {
    setEmail('');
    setTrackingId('');
    setAddress('');
    setIdToken('');
    setStep('email');
  };

  if (step === 'connected') {
    return (
      <ConnectedStep
        address={address}
        email={email}
        idToken={idToken}
        onLogout={handleLogout}
      />
    );
  }

  if (step === 'code') {
    return (
      <CodeStep
        email={email}
        trackingId={trackingId}
        onSuccess={handleCodeSuccess}
        onBack={() => setStep('email')}
      />
    );
  }

  return <EmailStep onSuccess={handleEmailSuccess} />;
};

export default App;
