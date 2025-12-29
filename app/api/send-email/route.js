
import nodemailer from 'nodemailer';

export async function POST(req) {
    try {
        const { email, flight } = await req.json();

        if (!email || !flight) {
            return new Response(JSON.stringify({ error: 'Missing email or flight data' }), { status: 400 });
        }

        const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: parseInt(process.env.SMTP_PORT || '587'),
            secure: process.env.SMTP_SECURE === 'true',
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });

        const formatDate = (dateString) => {
            if (!dateString) return '-';
            return new Date(dateString).toLocaleString();
        };

        const mailOptions = {
            from: process.env.EMAIL_FROM,
            to: email,
            subject: `Flight Tracking Update: ${flight.flight.iata}`,
            html: `
                <div style="font-family: 'Roboto', Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #dadce0; border-radius: 8px; overflow: hidden;">
                    <div style="background-color: #f8f9fa; padding: 20px; text-align: center; border-bottom: 1px solid #dadce0;">
                        <h2 style="color: #202124; margin: 0;">Nano Banana Flight Tracker</h2>
                    </div>
                    <div style="padding: 20px;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px;">
                            <div style="text-align: center; flex: 1;">
                                <div style="font-size: 24px; font-weight: bold; color: #202124;">${flight.departure.iata}</div>
                                <div style="font-size: 14px; color: #5f6368;">${flight.departure.airport}</div>
                            </div>
                            <div style="font-size: 24px; color: #dadce0;">✈</div>
                            <div style="text-align: center; flex: 1;">
                                <div style="font-size: 24px; font-weight: bold; color: #202124;">${flight.arrival.iata}</div>
                                <div style="font-size: 14px; color: #5f6368;">${flight.arrival.airport}</div>
                            </div>
                        </div>

                        <div style="background-color: #e8f0fe; color: #1967d2; padding: 10px; text-align: center; border-radius: 4px; font-weight: bold; margin-bottom: 20px;">
                            Status: ${flight.flight_status.toUpperCase()}
                        </div>

                        <table style="width: 100%; border-collapse: collapse;">
                            <tr>
                                <td style="padding: 10px; border: 1px solid #eee;">
                                    <div style="font-size: 12px; color: #5f6368;">Flight Number</div>
                                    <div style="font-weight: bold;">${flight.flight.iata}</div>
                                </td>
                                <td style="padding: 10px; border: 1px solid #eee;">
                                    <div style="font-size: 12px; color: #5f6368;">Airline</div>
                                    <div style="font-weight: bold;">${flight.airline.name}</div>
                                </td>
                            </tr>
                            <tr>
                                <td style="padding: 10px; border: 1px solid #eee;">
                                    <div style="font-size: 12px; color: #5f6368;">Departure (Scheduled)</div>
                                    <div>${formatDate(flight.departure.scheduled)}</div>
                                </td>
                                <td style="padding: 10px; border: 1px solid #eee;">
                                    <div style="font-size: 12px; color: #5f6368;">Arrival (Scheduled)</div>
                                    <div>${formatDate(flight.arrival.scheduled)}</div>
                                </td>
                            </tr>
                            <tr>
                                <td style="padding: 10px; border: 1px solid #eee;">
                                    <div style="font-size: 12px; color: #5f6368;">Terminal / Gate</div>
                                    <div>${flight.departure.terminal || '-'} / ${flight.departure.gate || '-'}</div>
                                </td>
                                <td style="padding: 10px; border: 1px solid #eee;">
                                    <div style="font-size: 12px; color: #5f6368;">Departure Timezone</div>
                                    <div>${flight.departure.timezone}</div>
                                </td>
                            </tr>
                        </table>
                    </div>
                    <div style="background-color: #f8f9fa; padding: 15px; text-align: center; font-size: 12px; color: #70757a; border-top: 1px solid #dadce0;">
                        This is an automated tracking update from Nano Banana.
                    </div>
                </div>
            `,
        };

        await transporter.sendMail(mailOptions);

        return new Response(JSON.stringify({ success: true }), { status: 200 });
    } catch (error) {
        console.error('Email Error:', error);
        return new Response(JSON.stringify({ error: error.message }), { status: 500 });
    }
}
