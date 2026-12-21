import { ScanForm } from '@/components/ScanForm';

export default function RapportNietGevonden() {
  return (
    <div className="wrap narrow page">
      <h1>Rapport niet gevonden</h1>
      <p>Dit rapport bestaat niet (meer). Rapporten bewaren we 90 dagen. Doe gerust een nieuwe scan.</p>
      <ScanForm />
    </div>
  );
}
