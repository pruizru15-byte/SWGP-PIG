const nodemailer = require('nodemailer');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../../.env') });

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendResetCodeEmail = async (email, code) => {
  const mailOptions = {
    from: `"SWGP Soporte" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: 'Código de Recuperación de Contraseña - SWGP',
    html: `
      <div style="font-family: Arial, sans-serif; color: #333;">
        <h2 style="color: #4f46e5;">Recuperación de Contraseña</h2>
        <p>Has solicitado restablecer tu contraseña en el sistema SWGP.</p>
        <p>Tu código de verificación es:</p>
        <div style="background-color: #f3f4f6; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0;">
          <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #1f2937;">${code}</span>
        </div>
        <p>Este código expirará en 15 minutos.</p>
        <p>Si no solicitaste este cambio, puedes ignorar este correo.</p>
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;">
        <p style="font-size: 12px; color: #6b7280;">Este es un mensaje automático, por favor no lo respondas.</p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Email enviado a ${email}`);
    return true;
  } catch (error) {
    console.error('Error enviando email:', error);
    throw error;
  }
};

module.exports = {
  sendResetCodeEmail,
};
