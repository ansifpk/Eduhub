import nodeMailer from "nodemailer";
import { ISentEmail } from "../../domain/interfaces/serviceInterfaces/ISentEmail";
import { logger } from "../../shared/logger";

export class SentEmail implements ISentEmail {
  async sentEmailVerification(email: string, otp: string): Promise<any> {
    const transporter = nodeMailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL,
        pass: process.env.PASSWORD,
      }
    }); 

    try {
      const mailOptions = {
        from: process.env.EMAIL,
        to: email,
        subject: "Verify Your email",
        html: `Your OTP is: ${otp}`,
      };
      
      const info = await transporter.sendMail(mailOptions);
      return info;
    } catch (error) {
      logger.error({ to: email, err: error }, "sending email failed");
      throw error;
    } finally {
      transporter.close(); // ✅ This is the critical fix
    }
  }
}