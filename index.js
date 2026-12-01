const express = require('express');
const pool = require('./db');

const app = express();
const PORT = 3015;
const cors = require('cors');

app.use(cors());
app.use(express.json());



//ASYNC FOR AWAIT 
app.post('/api/students',async (req,res) =>{
    const{name,email, studentId, course, mealPlan} = req.body;

    if(!name || !email || !studentId || !course || !mealPlan){
        return res.status(400).json({
            error: "All the fields are required!"
        })
    }

    try {
        const result = await pool.query(
            //$1 etc for parametized placeholders
            `INSERT INTO students (name,email,student_Id,course,meal_Plan)
            VALUES($1,$2,$3,$4,$5)
            RETURNING *;`,
            [name,email,studentId,course,mealPlan]
        )

        res.status(201).json({
            message:"student registered successfully",
            student: result.rows[0]
    })
    } catch (error) {
        if(error === '23505'){
            return res.status(401).json({
                error:"Email or StudentId already exists"
            });
        }
        res.status(500).json({error:error.message})
    }

})

app.get('/api/students', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT * FROM students ORDER BY id;`
        );

        res.status(200).json({
            students: result.rows
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});


app.put('/api/students/:id', async (req, res) => {
    const { id } = req.params;
    const { name, email, studentId, course, mealPlan } = req.body;

    if (!name || !email || !studentId || !course || !mealPlan) {
        return res.status(400).json({
            error: "Every field is required!"
        });
    }

    try {
        const result = await pool.query(
            `UPDATE students
             SET name = $1,
                 email = $2,
                 student_Id = $3,
                 course = $4,
                 meal_Plan = $5
             WHERE id = $6
             RETURNING *;`,
            [name, email, studentId, course, mealPlan, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: "Student not found"
            });
        }

        res.status(200).json({
            message: "Student updated successfully",
            student: result.rows[0]
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});


app.delete('/api/students/:id', async (req, res) => {
    const { id } = req.params;

    try {
        const result = await pool.query(
            `DELETE FROM students
             WHERE id = $1
             RETURNING *;`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: "Student not found"
            });
        }

        res.status(200).json({
            message: "Student deleted successfully",
            student: result.rows[0]
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});
app.listen(PORT,() =>{
    console.log( `server running on http://localhost:${PORT}`)
})