
'use client';

import { useState } from 'react';
import styles from './FlightDetails.module.css';
import FlightPath3D from './FlightPath3D';

export default function FlightDetails({ flight }) {
    const [email, setEmail] = useState('');
    const [sending, setSending] = useState(false);
    const [status, setStatus] = useState({ type: '', message: '' });
    const [show3D, setShow3D] = useState(false);
    const [coords, setCoords] = useState(null);
    const [fetchingCoords, setFetchingCoords] = useState(false);

    const fetchCoordinates = async () => {
        if (coords) {
            setShow3D(!show3D);
            return;
        }

        setFetchingCoords(true);
        setStatus({ type: '', message: '' });

        try {
            const [depRes, arrRes] = await Promise.all([
                fetch(`/api/airports?iata=${flight.departure.iata}`),
                fetch(`/api/airports?iata=${flight.arrival.iata}`)
            ]);

            if (!depRes.ok || !arrRes.ok) throw new Error('API request failed');

            const depData = await depRes.json();
            const arrData = await arrRes.json();

            if (depData.data?.[0] && arrData.data?.[0]) {
                setCoords({
                    departure: {
                        lat: parseFloat(depData.data[0].latitude),
                        lon: parseFloat(depData.data[0].longitude),
                        iata: flight.departure.iata
                    },
                    arrival: {
                        lat: parseFloat(arrData.data[0].latitude),
                        lon: parseFloat(arrData.data[0].longitude),
                        iata: flight.arrival.iata
                    }
                });
                setShow3D(true);
            } else {
                throw new Error('Coordinates not found for these airports.');
            }
        } catch (err) {
            console.error('Coord fetch error:', err);
            setStatus({ type: 'error', message: 'Unable to load 3D map: Coordinate data missing.' });
        } finally {
            setFetchingCoords(false);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return date.toISOString().slice(0, 19).replace('T', ' ');
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'active': return '#4caf50';
            case 'landed': return '#4caf50';
            case 'scheduled': return '#4caf50';
            case 'cancelled': return '#f44336';
            case 'incident': return '#ff9800';
            case 'diverted': return '#ff9800';
            default: return '#74849a';
        }
    };

    const getCalendarUrl = () => {
        const startDate = new Date(flight.departure.scheduled).toISOString().replace(/-|:|\.\d\d\d/g, "");
        const endDate = new Date(flight.arrival.scheduled).toISOString().replace(/-|:|\.\d\d\d/g, "");

        const title = `Flight ${flight.flight.iata}: ${flight.departure.iata} to ${flight.arrival.iata}`;
        const details = `Flight Status: ${flight.flight_status}\nTerminal: ${flight.departure.terminal || 'N/A'}\nGate: ${flight.departure.gate || 'N/A'}`;
        const location = `${flight.departure.airport} to ${flight.arrival.airport}`;

        return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${startDate}/${endDate}&details=${encodeURIComponent(details)}&location=${encodeURIComponent(location)}`;
    };

    const handleSendEmail = async (e) => {
        if (e) e.preventDefault();
        if (!email || !email.includes('@')) {
            setStatus({ type: 'error', message: 'Please enter a valid email address.' });
            return;
        }

        setSending(true);
        setStatus({ type: '', message: '' });

        try {
            const response = await fetch('/api/send-email', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, flight }),
            });

            const result = await response.json();

            if (response.ok) {
                setStatus({ type: 'success', message: 'Flight details sent successfully!' });
                setEmail('');
            } else {
                throw new Error(result.error || 'Failed to send email.');
            }
        } catch (err) {
            setStatus({ type: 'error', message: err.message });
        } finally {
            setSending(false);
        }
    };

    return (
        <div className={styles.detailsContainer}>
            <a
                href={getCalendarUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.clickableArea}
            >
                {/* Header Section */}
                <div className={styles.header}>
                    <div className={styles.headerInfo}>
                        <div className={styles.flightIdent}>
                            <div className={styles.flightNumber}>{flight.flight.iata}</div>
                            <div className={styles.airlineName}>{flight.airline.name} ({flight.airline.iata})</div>
                        </div>
                        <div className={styles.headerRoute}>
                            <div className={styles.routePoint}>
                                <div className={styles.headerCode}>{flight.departure.iata}</div>
                                <div className={styles.headerCity}>{flight.departure.airport.split(' ')[0]} Int.</div>
                            </div>
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="#202124"><path d="M10.18 9L17.5 12l-7.32 3V9zM3 13h1.17l.5-1.5H3V13zm15.83-5.22l-.66 1.98L17.5 12l.67 2.24.66 1.98H21v-6.44h-2.17zM3 16h1.67l.5-1.5H3V16zm0-6h1.67l.5-1.5H3V10z" /></svg>
                            <div className={styles.routePoint}>
                                <div className={styles.headerCode}>{flight.arrival.iata}</div>
                                <div className={styles.headerCity}>{flight.arrival.airport.split(' ')[0]} Int.</div>
                            </div>
                        </div>
                    </div>
                    <div className={styles.statusBadge} style={{ backgroundColor: getStatusColor(flight.flight_status) }}>
                        <div className={styles.statusText}>{flight.flight_status.charAt(0).toUpperCase() + flight.flight_status.slice(1)}</div>
                        <div className={styles.statusSub}>On Time</div>
                    </div>
                </div>

                {/* Main Content */}
                <div className={styles.content}>
                    {/* Departure Column */}
                    <div className={styles.column}>
                        <div className={styles.columnHeader}>
                            <div className={styles.columnLabel}>Departure</div>
                        </div>
                        <div className={styles.airportName}>{flight.departure.airport}</div>
                        <div className={styles.airportCodes}>IATA: {flight.departure.iata} • ICAO: {flight.departure.icao || 'N/A'}</div>

                        <div className={styles.timeGrid}>
                            <div className={styles.timeItem}>
                                <span className={styles.timeLabel}>Scheduled</span>
                                <span className={styles.timeValue}>{formatDate(flight.departure.scheduled)}</span>
                            </div>
                            <div className={styles.timeItem}>
                                <span className={styles.timeLabel}>Estimated</span>
                                <span className={styles.timeValue}>{formatDate(flight.departure.estimated)}</span>
                            </div>
                            <div className={styles.timeItem}>
                                <span className={styles.timeLabel}>Actual</span>
                                <span className={styles.timeValue}>{formatDate(flight.departure.actual)}</span>
                            </div>
                            <div className={styles.timeItem}>
                                <span className={styles.timeLabel}>Runway</span>
                                <span className={styles.timeValue}>{formatDate(flight.departure.actual_runway)}</span>
                            </div>
                        </div>

                        <div className={styles.badgeContainer}>
                            <div className={styles.badge}>
                                <div className={styles.badgeKey}>Terminal</div>
                                <div className={styles.badgeValue}>{flight.departure.terminal || '-'}</div>
                            </div>
                            <div className={styles.badge}>
                                <div className={styles.badgeKey}>Gate</div>
                                <div className={styles.badgeValue}>{flight.departure.gate || '-'}</div>
                            </div>
                        </div>
                    </div>

                    {/* Arrival Column */}
                    <div className={styles.column}>
                        <div className={styles.columnHeader}>
                            <div className={styles.columnLabel}>Arrival</div>
                        </div>
                        <div className={styles.airportName}>{flight.arrival.airport}</div>
                        <div className={styles.airportCodes}>IATA: {flight.arrival.iata} • ICAO: {flight.arrival.icao || 'N/A'}</div>

                        <div className={styles.timeGrid}>
                            <div className={styles.timeItem}>
                                <span className={styles.timeLabel}>Scheduled</span>
                                <span className={styles.timeValue}>{formatDate(flight.arrival.scheduled)}</span>
                            </div>
                            <div className={styles.timeItem}>
                                <span className={styles.timeLabel}>Estimated</span>
                                <span className={styles.timeValue}>{formatDate(flight.arrival.estimated)}</span>
                            </div>
                            <div className={styles.timeItem}>
                                <span className={styles.timeLabel}>Actual</span>
                                <span className={styles.timeValue}>{formatDate(flight.arrival.actual)}</span>
                            </div>
                            <div className={styles.timeItem}>
                                <span className={styles.timeLabel}>Runway</span>
                                <span className={styles.timeValue}>{formatDate(flight.arrival.actual_runway)}</span>
                            </div>
                        </div>

                        <div className={styles.badgeContainer}>
                            <div className={styles.badge}>
                                <div className={styles.badgeKey}>Terminal</div>
                                <div className={styles.badgeValue}>{flight.arrival.terminal || '-'}</div>
                            </div>
                            <div className={styles.badge}>
                                <div className={styles.badgeKey}>Gate</div>
                                <div className={styles.badgeValue}>{flight.arrival.gate || '-'}</div>
                            </div>
                        </div>
                    </div>
                </div>
            </a>

            {/* Footer Section */}
            <div className={styles.footer}>
                <div className={styles.footerInfo}>
                    <div>
                        <span>Departure Timezone: {flight.departure.timezone}</span>
                        <span style={{ margin: '0 8px' }}>•</span>
                        <span>Arrival Timezone: {flight.arrival.timezone}</span>
                    </div>
                    <a href={getCalendarUrl()} target="_blank" rel="noopener noreferrer" style={{ color: '#1a73e8', fontWeight: 500, textDecoration: 'none' }}>
                        Add to Calendar ↗
                    </a>
                </div>

                <div style={{ marginTop: '1rem', borderTop: '1px dotted #dadce0', paddingTop: '1rem' }}>
                    <button
                        className={styles.sendButton}
                        style={{ backgroundColor: show3D ? '#5f6368' : '#1a73e8', width: '100%', justifyContent: 'center' }}
                        onClick={fetchCoordinates}
                        disabled={fetchingCoords}
                    >
                        {fetchingCoords ? 'Loading 3D Data...' : show3D ? 'Hide 3D Flight Path' : 'View 3D Flight Path'}
                    </button>
                </div>

                {show3D && coords && (
                    <FlightPath3D
                        departure={coords.departure}
                        arrival={coords.arrival}
                        flightStatus={flight.flight_status}
                    />
                )}

                <div className={styles.emailSection}>
                    <input
                        type="email"
                        placeholder="Enter email to send details"
                        className={styles.emailInput}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                    <button
                        className={styles.sendButton}
                        onClick={handleSendEmail}
                        disabled={sending}
                    >
                        {sending ? 'Sending...' : 'Send Details'}
                    </button>
                </div>
                {status.message && (
                    <div className={`${styles.statusMessage} ${status.type === 'success' ? styles.success : styles.error}`}>
                        {status.message}
                    </div>
                )}
            </div>
        </div>
    );
}
