const xlsx = require("xlsx");
const crypto = require("crypto");
const nodemailer = require("nodemailer");
const userController = require("../controllers/users");

// random password 16 ký tự
const generatePassword = () => {
  return crypto.randomBytes(8).toString("hex");
};

// mailtrap config
const transporter = nodemailer.createTransport({
  host: "sandbox.smtp.mailtrap.io",
  port: 2525,
  auth: {
    user: "78683198e9ee16",
    pass: "fcc9177d5b957b",
  },
});

// gửi mail
const sendMail = async (email, password) => {
  await transporter.sendMail({
    from: '"Admin" <admin@test.com>',
    to: email,
    subject: "Tài khoản của bạn",
    text: `Password của bạn là: ${password}`,
  });
};

const importUsersFromExcel = async (filePath) => {
  const workbook = xlsx.readFile(filePath);
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const data = xlsx.utils.sheet_to_json(sheet);

  for (let item of data) {
    const password = generatePassword();

    // check trùng email
    let existed = await userController.GetAnUserByEmail(item.email);
    if (existed) {
      console.log(`Email ${item.email} đã tồn tại`);
      continue;
    }

    // tạo user
    await userController.CreateAnUser(
      item.username,
      password,
      item.email,
      "69c7508d9e9ee5e714d0fe15",        // role fix theo đề
      null,          // session
      "",            // fullName
      "",            // avatar
      true,      // status
      0              // loginCount
    );

    // gửi mail
    await sendMail(item.email, password);

    await delay(1000);

    console.log(`✔ Created ${item.username}`);
  }
};

module.exports = importUsersFromExcel;