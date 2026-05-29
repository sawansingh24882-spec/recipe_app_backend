const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors({
    origin: "http://localhost:3000",
    credentials: true
}));
const session = require('express-session');

app.use(express.json());

app.use(session({
    secret: "mysecretkey",
    resave: false,
    saveUninitialized: true
}));

app.use((req, res, next) => {
    res.locals.user = req.session.userId;
    res.locals.userName = req.session.userName;
    next();
});


// View Engine
app.set('view engine', 'ejs');

// Static Folder (CSS / images)
const path = require('path');
app.use(express.static('static'));

const mysql = require("mysql2");

const con = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '1234',
    database: 'mydb'
});
con.connect((err) => {
    if (err) throw err;
    console.log("Database connected!");
});



app.get("/", (req, res) => {
    res.send('backend connected');
});


app.get("/recipes", (req, res) => {

});


app.get("/recipes/search", (req, res) => {

});

app.delete("/recipes/:id", (req, res) => {

});




app.get("/register", (req, res) => res.render("register"));
app.post("/register", (req, res) => {

    const { name, email, password } = req.body;

    const sql = "INSERT INTO users (name, email, password) VALUES (?, ?, ?)";

    con.query(sql, [name, email, password], (err, result) => {

        if (err) return res.json(err);

        res.json({ message: "User registered successfully" });

    });

});

app.get("/login", (req, res) => res.render("login"));

app.post("/login", (req, res) => {

    const { name, password } = req.body;

    const sql = "SELECT * FROM users WHERE name=? AND password=?";

    con.query(sql, [name, password], (err, result) => {

        if (err) return res.json(err);

        if (result.length > 0) {

            req.session.userId = result[0].id;
            req.session.userName = result[0].name;

            res.json({
                message: "Login successful",
                user: result[0]
            });

        } else {
            res.json({ message: "Invalid credentials" });
        }

    });

});

app.get("/recipes", (req, res) => {

    console.log("🔥 RECIPES API HIT");

    con.query("SELECT * FROM recipes", (err, result) => {

        if (err) {
            console.log(err);
            return res.json([]);
        }

        console.log("RESULT:", result);

        res.json(result);

    });

});
app.post("/recipes", (req, res) => {

    console.log("BODY:", req.body);

    const { name, ingredients, instructions, user_id } = req.body;

    const sql = `
        INSERT INTO recipes (name, ingredients, instructions, user_id)
        VALUES (?, ?, ?, ?)
    `;

    con.query(sql, [name, ingredients, instructions, user_id], (err, result) => {

        if (err) {
            console.log(err);
            return res.json({ success: false });
        }

        console.log("Inserted:", result.insertId);

        
        res.json({ success: true, message: "Recipe added successfully" });

    });

});
app.delete("/recipes/:id", (req, res) => {

    const id = req.params.id;

    db.query("DELETE FROM recipes WHERE id = ?", [id], (err, result) => {
        if (err) return res.json(err);

        res.json({ message: "Recipe deleted" });
    });

});
app.get("/recipes/search", (req, res) => {

    const q = req.query.q;

    const sql = "SELECT * FROM recipes WHERE name LIKE ?";

    db.query(sql, [`%${q}%`], (err, result) => {
        if (err) return res.json(err);

        res.json(result);
    });

});

app.get("/favorites/:user_id", (req, res) => {

    const user_id = req.params.user_id;

    const sql = `
        SELECT recipes.*
        FROM recipes
        JOIN favorites ON recipes.id = favorites.recipe_id
        WHERE favorites.user_id = ?
    `;

    db.query(sql, [user_id], (err, result) => {
        if (err) return res.json(err);

        res.json(result);
    });

});

app.post("/favorites", (req, res) => {

    const { user_id, recipe_id } = req.body;

    const sql = "INSERT INTO favorites (user_id, recipe_id) VALUES (?, ?)";

    db.query(sql, [user_id, recipe_id], (err, result) => {
        if (err) return res.json(err);

        res.json({ message: "Added to favorites" });
    });

});

app.delete("/favorites", (req, res) => {

    const { user_id, recipe_id } = req.body;

    const sql = "DELETE FROM favorites WHERE user_id = ? AND recipe_id = ?";

    db.query(sql, [user_id, recipe_id], (err, result) => {
        if (err) return res.json(err);

        res.json({ message: "Removed from favorites" });
    });

});



app.listen(5000, () => {
    console.log("Server started");
});