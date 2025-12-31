'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import OrientationLock from '@/components/OrientationLock';
import Envelope from '@/components/Envelope';
import TimeMachine from '@/components/TimeMachine';

type Phase = 'envelope' | 'timemachine' | 'experience';

export default function Home() {
  const [phase, setPhase] = useState<Phase>('envelope');
  const router = useRouter();

  const handleEnvelopeComplete = () => {
    setPhase('timemachine');
  };

  const handleTimeMachineComplete = () => {
    router.push('/experience');
  };

  return (
    <OrientationLock>
      <main className="min-h-screen min-h-dvh">
        {phase === 'envelope' && (
          <Envelope 
            onComplete={handleEnvelopeComplete}
            senderName="Musab"
          />
        )}
        
        {phase === 'timemachine' && (
          <TimeMachine 
            onComplete={handleTimeMachineComplete}
            targetYear={2025}
            targetMonth="January"
          />
        )}
      </main>
    </OrientationLock>
  );
}
