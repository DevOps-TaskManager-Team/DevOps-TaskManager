const app = require("./src/app");

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log("MY DEVOPS TASK MANAGER SERVER STARTED");
    console.log(`Server running on port ${PORT}`);
});
// Test Jenkins automatic trigger 
