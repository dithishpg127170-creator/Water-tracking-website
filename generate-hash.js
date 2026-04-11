import bcrypt from 'bcryptjs';

bcrypt.hash('12345', 10, (err, hash) => {
  if (err) {
    console.error(err);
    process.exit(1);
  }
  console.log(hash);
});
