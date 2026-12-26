import nodemailer from "nodemailer";
import { errorName } from "@/lib/input";

/*
sending emails using the nodemailer library
*/

interface EmailOptions {
  to: string;
  subject: string;
  text: string;
  html: string;
}

export async function sendEmail({ to, subject, text, html }: EmailOptions) {
  //create transporter object using the default SMTP transport
  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_SERVER_HOST,
    port: parseInt(process.env.EMAIL_SERVER_PORT || "587"),
    // Refuse to send the password unencrypted: without this, a server reply with
    // STARTTLS stripped (by someone on the network) makes the login go in plain text.
    requireTLS: true,
    auth: {
      user: process.env.EMAIL_SERVER_USER,
      pass: process.env.EMAIL_SERVER_PASSWORD,
    },
  });

  try {
    // send mail with defined transport object
    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to,
      subject,
      text,
      html,
    });
    console.log("Email sent successfully");
  } catch (error) {
    // The type only: an SMTP error holds the server reply and the recipients.
    console.error("Error sending email:", errorName(error));
    throw new Error("Failed to send email");
  }
}
