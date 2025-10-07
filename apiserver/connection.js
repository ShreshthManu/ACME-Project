import mysql from "mysql";


const connection = mysql.createConnection({
  host: "localhost",
  port: 3306,
  database: "acme25_jul",
  user: "root",
  password: "Manu@2004",
});

export default connection;
connection.connect((err) => {
  if (err) {
    console.log("DB Connection Failed:", err);
    return;
  }
  console.log("DB connection successful.");
});

