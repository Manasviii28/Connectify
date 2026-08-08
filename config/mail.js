const nodemailer=require('nodemailer');

const transporter=nodemailer.createTransport({
    service:"gmail",
    auth:{
        user:process.env.EMAIL,
        pass:process.env.PASSWORD
    }
   
});

async function sendResetPasswordEmail(email,token){
    const resetLink = `http://localhost:3000/reset-password/${token}`;
    let info=await transporter.sendMail({
        from: process.env.EMAIL,
        to: email,
        subject: "Reset Your Connectify Password 🔒",
        html: `
        <h2>Reset Your Password</h2>

            <p>Hello,</p>

            <p>We received a request to reset your password for your Connectify account.</p>

            <p>Click the button below to reset your password:</p>

            <a href="${resetLink}" style="
                display:inline-block;
                padding:10px 20px;
                background-color:#4CAF50;
                color:white;
                text-decoration:none;
                border-radius:5px;
            ">
                Reset Password
            </a>

            <p>Or copy and paste this link into your browser:</p>

            <p>${resetLink}</p>

            <br>

            <p>This link will expire in <strong>10 minutes</strong>.</p>

            <p>If you didn't request a password reset, you can safely ignore this email.</p>

            <br>

        `
            });
        

}

module.exports={transporter,sendResetPasswordEmail};