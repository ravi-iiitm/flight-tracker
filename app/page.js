
import FlightLookup from './components/FlightLookup';
import styles from './page.module.css';

export default function Home() {
  return (
    <main className={styles.main}>
      <div className={styles.center}>
        <FlightLookup />
      </div>
    </main>
  );
}
