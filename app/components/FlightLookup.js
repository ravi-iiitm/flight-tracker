
'use client';

import { useState } from 'react';
import styles from './FlightLookup.module.css';
import FlightDetails from './FlightDetails';

export default function FlightLookup() {
    const [flightNumber, setFlightNumber] = useState('');
    const [flightData, setFlightData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSearch = async (e) => {
        if (e) e.preventDefault();
        if (!flightNumber.trim()) return;

        setLoading(true);
        setError('');
        setFlightData(null);

        try {
            const response = await fetch(`/api/flight-lookup?flight_iata=${flightNumber}`);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to fetch flight data');
            }

            if (!data.data || data.data.length === 0) {
                throw new Error('No flight found with this number');
            }

            setFlightData(data.data[0]);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.wrapper}>
            <div className={styles.logoContainer}>
                <img src="/logo.png" alt="Flight Tracker" className={styles.logo} />
            </div>

            <div className={styles.searchBar}>
                <div className={styles.inputSection}>
                    <div className={styles.inputIcon}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="#5f6368"><path d="M7 15h10v2H7zm0-4h10v2H7zm0-4h10v2H7zm-2-4h14c1.1 0 2 .9 2 2v14c0 1.1-.9 2-2 2H5c-1.1 0-2-.9-2-2V5c0-1.1.9-2 2-2z" /></svg>
                    </div>
                    <input type="text" placeholder="Airline (e.g. United Airlines)" className={styles.input} />
                </div>

                <div className={styles.inputSection}>
                    <div className={styles.inputIcon}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="#5f6368"><path d="M10.18 9L17.5 12l-7.32 3V9zM3 13h1.17l.5-1.5H3V13zm15.83-5.22l-.66 1.98L17.5 12l.67 2.24.66 1.98H21v-6.44h-2.17zM3 16h1.67l.5-1.5H3V16zm0-6h1.67l.5-1.5H3V10z" /></svg>
                    </div>
                    <input
                        type="text"
                        value={flightNumber}
                        onChange={(e) => setFlightNumber(e.target.value.toUpperCase())}
                        onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                        placeholder="Flight Number (e.g. UA2402)"
                        className={styles.input}
                    />
                </div>

                <div className={styles.inputSection}>
                    <div className={styles.inputIcon}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="#5f6368"><path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z" /></svg>
                    </div>
                    <select className={styles.select}>
                        <option>Today</option>
                        <option>Yesterday</option>
                        <option>Tomorrow</option>
                    </select>
                </div>

                <button onClick={() => handleSearch()} className={styles.searchButton} disabled={loading}>
                    {loading ? 'SEARCHING...' : 'SEARCH FLIGHT'}
                </button>
            </div>

            {error && <div className={styles.error}>{error}</div>}

            {flightData && <FlightDetails flight={flightData} />}
        </div>
    );
}
