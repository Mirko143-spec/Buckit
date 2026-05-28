import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "localhost",
  port: Number(process.env.SMTP_PORT) || 1025,
  secure: process.env.SMTP_SECURE === "true",
  auth: process.env.SMTP_USER
    ? {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
      }
    : undefined,
});

const FROM = process.env.EMAIL_FROM || "hej@buckit.se";
const APP_NAME = "Buckit";
const BRAND_NAVY = "#1c2e42";
const BRAND_BLUE = "#4a7aab";

interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail({ to, subject, html }: SendEmailParams) {
  await transporter.sendMail({
    from: `"${APP_NAME}" <${FROM}>`,
    to,
    subject,
    html,
  });
}

const baseCss = `
  body {
    margin: 0;
    padding: 0;
    background-color: #faf7f2;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif;
  }
`;

const logoHtml = `
  <div style="text-align:center;padding:40px 0 20px;">
    <svg viewBox="0 0 650 350" style="width:180px;height:auto;" xmlns="http://www.w3.org/2000/svg">
      <path fill-rule="evenodd" clip-rule="evenodd" fill="${BRAND_NAVY}" d="M300.837 0.77187C269.351 2.27587 200.969 11.1759 186.337 15.6739C184.687 16.1809 178.837 17.5339 173.337 18.6799C154.399 22.6249 126.779 31.1139 103.837 40.0409C54.3164 59.3089 18.9434 85.4619 6.2204 112.213C1.0544 123.075 -0.497606 130.593 0.132394 141.712C0.876394 154.859 4.2534 164.869 11.8404 176.424C32.6704 208.144 74.8834 236.81 131.837 257.911C173.632 273.396 227.853 284.515 282.837 288.877C303.31 290.501 363.815 290.507 385.837 288.886C404.993 287.477 447.244 281.732 461.076 278.656C465.883 277.587 470.046 276.713 470.326 276.713C471.72 276.713 470.468 274.153 467.109 270.134C464.928 267.524 462.814 265.891 462.015 266.198C458.622 267.5 417.808 273.767 403.837 275.131C365.393 278.884 321.568 279.45 283.337 276.688C226.851 272.607 167.572 259.818 125.477 242.632C101.438 232.818 68.3224 215.252 63.3014 209.653L61.3374 207.463L64.3374 208.069C87.9504 212.836 104.844 211.171 115.518 203.023C121.855 198.186 123.48 196.224 126.542 189.713C128.656 185.216 129.215 182.284 129.604 173.636C130.405 155.815 125.645 144.817 113.888 137.327L107.876 133.497L111.606 131C117.737 126.897 119.495 124.858 122.486 118.383C124.993 112.957 125.335 111.067 125.322 102.713C125.308 93.8309 125.087 92.8049 121.918 86.9349C118.044 79.7599 111.558 74.3539 104.058 72.0489C98.5864 70.3669 82.3484 70.1789 73.3374 71.6929C64.9744 73.0979 63.8774 73.0049 66.3374 71.0999C69.0544 68.9959 78.5694 64.0859 88.8374 59.4899C93.5124 57.3979 98.2374 55.2709 99.3374 54.7639C121.467 44.5649 167.207 31.3289 203.337 24.6689C226.254 20.4439 229.032 20.0229 252.337 17.2489C286.375 13.1969 300.435 12.3889 336.337 12.4219C375.823 12.4579 401.803 14.4679 444.337 20.7789C461.327 23.2999 500.805 32.4959 516.337 37.5509C562.99 52.7349 592.978 68.7559 613.884 89.6649C621.668 97.4499 630.471 109.835 632.287 115.555C632.895 117.471 633.693 117.713 639.404 117.713C643.958 117.713 645.837 117.34 645.837 116.435C645.837 114.637 638.593 100.679 634.701 94.9779C630.525 88.8609 614.982 73.3049 607.712 67.9659C601.134 63.1349 583.521 52.2229 576.337 48.5279C555.68 37.9039 521.462 25.5959 492.284 18.2939C480.854 15.4339 450.214 9.51786 435.327 7.29686C392.746 0.943863 345.358 -1.35513 300.837 0.77187ZM298.887 26.8049C286.402 29.2519 274.502 39.3019 267.922 52.9559C256.962 75.6969 253.277 102.646 254.145 153.713C254.677 185.042 255.297 191.9 259.439 212.213C264.181 235.467 275.233 253.843 288.488 260.506C298.163 265.371 313.022 265.911 323.932 261.796C341.44 255.192 353.23 233.125 354.564 204.463L355.112 192.713H348.673H342.234L341.106 205.963C339.479 225.074 335.439 235.928 326.731 244.589C321.535 249.757 315.531 252.066 307.567 251.96C291.935 251.753 281.252 240.562 274.398 217.213C265.777 187.845 264.34 126.175 271.334 85.6909C276.683 54.7219 289.283 38.7329 308.337 38.7329C324.9 38.7329 334.53 49.0949 339.264 72.0129C340.129 76.2019 340.842 81.7849 340.848 84.4209C340.854 87.0569 341.138 90.9009 341.479 92.9629L342.099 96.7129H348.616H355.134L354.549 85.4629C353.489 65.0699 347.126 46.8449 337.656 37.0789C328.671 27.8119 313.821 23.8769 298.887 26.8049ZM374.837 145.165C374.837 259.107 374.894 262.713 376.697 262.713C377.721 262.713 380.646 262.427 383.197 262.077L387.837 261.441V212.232V163.023L391.815 156.868C394.003 153.483 396.141 150.729 396.565 150.748C396.99 150.767 400.709 155.829 404.831 161.998C412.758 173.862 438.4 211.589 456.507 238.027C469.142 256.477 472.049 260.335 484.931 275.74C510.742 306.606 536.914 327.635 564.672 339.808C573.522 343.69 574.422 343.895 576.785 342.576C579.644 340.978 580.712 336.472 578.782 334.147C578.123 333.352 571.758 329.788 564.64 326.227C538.71 313.255 519.828 297.442 494.171 267.213C490.903 263.363 486.419 257.738 484.206 254.713C481.993 251.688 477.614 245.739 474.476 241.492C471.337 237.246 462.648 224.646 455.166 213.492C436.242 185.279 419.71 160.978 411.555 149.389C407.506 143.635 404.829 138.871 405.093 137.889C405.508 136.348 412.15 126.488 448.173 73.9379C465.406 48.7989 469.837 42.0419 469.837 40.9009C469.837 40.3729 467.699 39.6379 465.087 39.2699C462.475 38.9009 459.58 38.3789 458.655 38.1099C457.39 37.7429 454.29 41.5529 446.155 53.4749C429.508 77.8699 393.463 131.508 392.298 133.618C388.267 140.919 388.364 142.008 387.837 83.6169L387.337 28.2129L381.087 27.9149L374.837 27.6179V145.165ZM223.315 36.9629C223.062 37.6509 222.735 77.1379 222.588 124.713C222.279 224.669 222.897 218.058 212.96 227.79C206.739 233.884 202.117 235.713 192.943 235.713C176.773 235.713 166.148 227.813 162.405 213.007C161.047 207.633 160.837 196.309 160.837 128.424C160.837 85.3159 160.59 49.7989 160.288 49.4969C159.986 49.1959 157.061 49.6659 153.788 50.5429L147.837 52.1379V129.742C147.837 180.996 148.204 209.36 148.917 213.279C150.21 220.379 154.817 230.161 159.376 235.487C163.146 239.892 172.046 244.893 179.191 246.62C186.047 248.278 200.359 248.083 206.466 246.248C221.531 241.722 229.587 232.831 233.899 215.972C235.743 208.761 235.837 204.205 235.837 122.053V35.7129H229.806C225.892 35.7129 223.613 36.1519 223.315 36.9629ZM497.837 144.585C497.837 217.703 498.124 241.713 498.999 241.713C499.638 241.713 502.563 240.956 505.499 240.03L510.837 238.348L511.024 147.78C511.126 97.9678 511.239 55.8689 511.274 54.2259C511.346 50.8079 508.968 49.2369 502.045 48.1299L497.837 47.4569V144.585ZM550.837 98.5699V127.641L541.087 127.927L531.337 128.213L531.038 133.926L530.739 139.639L540.538 139.926L550.337 140.213L550.837 166.294L551.337 192.376L554.349 197.294C556.42 200.678 558.749 202.915 561.811 204.463C570.419 208.816 583.905 206.722 591.213 199.899C594.654 196.686 598.814 188.279 598.827 184.508C598.835 182.226 598.311 181.705 595.468 181.172C589.436 180.04 587.733 180.832 585.861 185.635C583.352 192.077 579.843 194.713 573.781 194.713C568 194.713 565.276 192.635 564.351 187.519C564.022 185.701 563.885 174.313 564.045 162.213L564.337 140.213H600.337H636.337L636.066 144.713C635.117 160.442 622.814 180.85 602.461 200.453C596.652 206.048 590.648 211.426 589.118 212.404C587.589 213.381 583.64 216.145 580.345 218.545C563.012 231.165 534.039 245.316 507.372 254.186C503.541 255.46 500.28 256.888 500.125 257.358C499.97 257.828 501.529 260.145 503.59 262.506L507.337 266.799L517.337 263.401C528.502 259.606 555.128 247.758 564.337 242.486C586.488 229.805 598.022 221.393 612.694 207.219C635.484 185.201 646.259 165.582 648.868 141.354C649.503 135.46 649.769 129.979 649.461 129.175C648.981 127.924 642.761 127.713 606.368 127.713H563.837V100.793V73.8739L558.587 72.1479C555.699 71.1979 552.775 70.2139 552.087 69.9599C551.105 69.5979 550.837 75.7339 550.837 98.5699ZM97.4334 83.1859C106.45 85.8629 111.837 93.8569 111.837 104.559C111.837 114.335 108.19 120.836 100.337 125.058C96.7434 126.99 94.4854 127.242 78.0874 127.54L59.8374 127.872V106.838V85.8039L63.5624 85.1049C82.3384 81.5819 90.4814 81.1209 97.4334 83.1859ZM46.8374 140.213C46.8374 186.858 46.6164 195.713 45.4514 195.713C43.1404 195.713 27.3794 178.354 22.3214 170.239C9.5484 149.746 8.6344 133.193 19.1724 113.213C22.3914 107.11 43.1844 84.7129 45.6314 84.7129C46.5584 84.7129 46.8374 97.5589 46.8374 140.213ZM100.337 142.56C111.594 147.637 116.062 155.633 115.971 170.534C115.921 178.632 115.533 180.813 113.35 185.276C108.769 194.639 100.704 198.713 86.7504 198.713C79.4904 198.713 65.5484 197.262 61.5874 196.094C59.9744 195.619 59.8374 193.38 59.8374 167.534V139.49L77.5874 139.898C93.3384 140.259 95.9004 140.559 100.337 142.56Z"/>
    </svg>
  </div>
`;

const footerHtml = `
  <div style="text-align:center;padding:30px 0;">
    <div style="height:1px;background:#e5e0d8;max-width:400px;margin:0 auto 24px;"></div>
    <p style="margin:0;font-size:13px;color:#8a8580;">
      Buckit — kom ut och gör det.
    </p>
    <p style="margin:8px 0 0;font-size:12px;color:#b0aba5;">
      Detta mejl skickades automatiskt, svara inte här.
    </p>
  </div>
`;

const buttonStyle = `display:inline-block;padding:14px 36px;background-color:${BRAND_BLUE};color:#fff;text-decoration:none;border-radius:12px;font-weight:600;font-size:15px;letter-spacing:0.3px;`;

const headerStyle = `font-size:26px;color:${BRAND_NAVY};font-weight:700;margin:0 0 8px;font-family:Georgia, 'Times New Roman', serif;`;

export function welcomeEmail(name: string): { subject: string; html: string } {
  return {
    subject: `Välkommen till Buckit, ${name}! 🎉`,
    html: `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"><style>${baseCss}</style></head>
      <body style="background:#faf7f2;margin:0;padding:0;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
          <tr><td align="center" style="padding:20px;">
            <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:16px;box-shadow:0 2px 12px rgba(0,0,0,0.04);">
              <tr><td style="padding:0;">
                ${logoHtml}
                <div style="padding:0 48px 40px;text-align:center;">
                  <div style="width:64px;height:64px;border-radius:50%;background:#eef4f9;margin:0 auto 24px;display:flex;align-items:center;justify-content:center;">
                    <span style="font-size:28px;">👋</span>
                  </div>
                  <h1 style="${headerStyle}">Välkommen, ${name}!</h1>
                  <p style="font-size:16px;color:#4a4a4a;line-height:1.7;margin:16px 0 0;">
                    Hej och varmt välkommen till <strong style="color:${BRAND_NAVY};">Buckit</strong>!
                  </p>
                  <p style="font-size:16px;color:#4a4a4a;line-height:1.7;margin:12px 0 0;">
                    Vi är så glada att du har hittat hit. Buckit är platsen där du upptäcker
                    aktiviteter i din närhet, träffar nya människor och gör saker som du älskar
                    — eller kanske något helt nytt.
                  </p>
                  <p style="font-size:16px;color:#4a4a4a;line-height:1.7;margin:12px 0 28px;">
                    Redo att komma igång? Utforska aktiviteter och börja bygga din bucket
                    redan idag.
                  </p>
                  <a href="${process.env.APP_URL || "http://localhost:3000"}/explore" style="${buttonStyle}">
                    Utforska aktiviteter
                  </a>
                </div>
                <div style="background:#f8f6f3;border-radius:0 0 16px 16px;padding:24px 48px;text-align:center;">
                  <p style="margin:0;font-size:15px;color:${BRAND_NAVY};line-height:1.6;">
                    Med vänliga hälsningar,<br>
                    <strong>Buckit-teamet</strong>
                  </p>
                </div>
                ${footerHtml}
              </td></tr>
            </table>
          </td></tr>
        </table>
      </body>
      </html>
    `,
  };
}

export function confirmEmailEmail(token: string): { subject: string; html: string } {
  const link = `${process.env.APP_URL || "http://localhost:3000"}/verify-email?token=${token}`;
  return {
    subject: `Bekräfta din e-post — Buckit`,
    html: `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"><style>${baseCss}</style></head>
      <body style="background:#faf7f2;margin:0;padding:0;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
          <tr><td align="center" style="padding:20px;">
            <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:16px;box-shadow:0 2px 12px rgba(0,0,0,0.04);">
              <tr><td style="padding:0;">
                ${logoHtml}
                <div style="padding:0 48px 40px;text-align:center;">
                  <div style="width:64px;height:64px;border-radius:50%;background:#eef4f9;margin:0 auto 24px;display:flex;align-items:center;justify-content:center;">
                    <span style="font-size:28px;">✉️</span>
                  </div>
                  <h1 style="${headerStyle}">Bekräfta din e-post</h1>
                  <p style="font-size:16px;color:#4a4a4a;line-height:1.7;margin:16px 0 0;">
                    Tack för att du registrerar dig på <strong style="color:${BRAND_NAVY};">Buckit</strong>!
                    För att aktivera ditt konto behöver du bekräfta din e-postadress.
                  </p>
                  <p style="font-size:16px;color:#4a4a4a;line-height:1.7;margin:12px 0 28px;">
                    Klicka på knappen nedan så är du igång på nolltid.
                  </p>
                  <a href="${link}" style="${buttonStyle}">
                    Bekräfta e-post
                  </a>
                  <p style="font-size:13px;color:#8a8580;margin:24px 0 0;line-height:1.5;">
                    Länken är giltig i 24 timmar. Om du inte registrerat dig på Buckit
                    kan du ignorera detta mejl.
                  </p>
                </div>
                <div style="background:#f8f6f3;border-radius:0 0 16px 16px;padding:24px 48px;text-align:center;">
                  <p style="margin:0;font-size:15px;color:${BRAND_NAVY};line-height:1.6;">
                    Med vänliga hälsningar,<br>
                    <strong>Buckit-teamet</strong>
                  </p>
                </div>
                ${footerHtml}
              </td></tr>
            </table>
          </td></tr>
        </table>
      </body>
      </html>
    `,
  };
}

export function resetPasswordEmail(token: string): { subject: string; html: string } {
  const link = `${process.env.APP_URL || "http://localhost:3000"}/reset-password?token=${token}`;
  return {
    subject: `Återställ ditt lösenord — Buckit`,
    html: `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"><style>${baseCss}</style></head>
      <body style="background:#faf7f2;margin:0;padding:0;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
          <tr><td align="center" style="padding:20px;">
            <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:16px;box-shadow:0 2px 12px rgba(0,0,0,0.04);">
              <tr><td style="padding:0;">
                ${logoHtml}
                <div style="padding:0 48px 40px;text-align:center;">
                  <div style="width:64px;height:64px;border-radius:50%;background:#eef4f9;margin:0 auto 24px;display:flex;align-items:center;justify-content:center;">
                    <span style="font-size:28px;">🔐</span>
                  </div>
                  <h1 style="${headerStyle}">Återställ ditt lösenord</h1>
                  <p style="font-size:16px;color:#4a4a4a;line-height:1.7;margin:16px 0 0;">
                    Du har begärt att få återställa ditt lösenord för
                    <strong style="color:${BRAND_NAVY};">Buckit</strong>.
                    Klicka på knappen nedan för att välja ett nytt lösenord.
                  </p>
                  <a href="${link}" style="${buttonStyle}">
                    Återställ lösenord
                  </a>
                  <div style="background:#fef6e6;border-radius:10px;padding:16px 20px;margin:24px 0 0;text-align:left;">
                    <p style="margin:0;font-size:13px;color:#8a6d2b;line-height:1.5;">
                      <strong>🔒</strong> Länken är giltig i <strong>1 timme</strong>.
                    </p>
                    <p style="margin:6px 0 0;font-size:13px;color:#8a6d2b;line-height:1.5;">
                      Om du <strong>inte</strong> har begärt en återställning av ditt lösenord
                      kan du ignorera detta mejl. Ditt konto är fortfarande säkert.
                    </p>
                  </div>
                </div>
                <div style="background:#f8f6f3;border-radius:0 0 16px 16px;padding:24px 48px;text-align:center;">
                  <p style="margin:0;font-size:15px;color:${BRAND_NAVY};line-height:1.6;">
                    Med vänliga hälsningar,<br>
                    <strong>Buckit-teamet</strong>
                  </p>
                </div>
                ${footerHtml}
              </td></tr>
            </table>
          </td></tr>
        </table>
      </body>
      </html>
    `,
  };
}
