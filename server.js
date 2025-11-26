const express = require('express');
const bcrypt = require('bcrypt');
const cookieparser =require('cookie-parser');

const app=express();
app.use(express.json());
app.use(cookieparser());
const PORT=3000;

// In-memory user store
const users = [];

function findUserByUsername(username) {
    return users.find(user => user.username === username);
}
function findUserByID(id) {
    return users.find(user => user.id === id);
}   

// An Api that allows authenticated users to create new users which accept eventName,date,location.description and tags by generating unique Id//

app.post('/create-user', async (req, res) => {
    const { username, password } = req.body;    
    if (findUserByUsername(username)) {
        return res.status(400).json({ message: 'Username already exists' });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = { id: users.length + 1, username, password: hashedPassword };
    users.push(newUser);
    res.status(201).json({ message: 'Event 1 created successfully' });
});

//An API that retorns all events as JSON array and handle missing or coruupted file//

app.get('/events', (req, res) => {
    const events = [
        { id: 1, eventName: 'Event One', date: '2024-07-01', location: 'Location One', description: 'Description One', tags: ['tag1', 'tag2'] },
        { id: 2, eventName: 'Event Two', date: '2024-08-15', location: 'Location Two', description: 'Description Two', tags: ['tag3', 'tag4'] },
    ];
    res.json(events);
});

app.put('/update-user/:id', async (req, res) => {
    const userId = parseInt(req.params.id, 10);
    const { username, password } = req.body;
    const user = findUserByID(userId);  
    if (!user) {
        return res.status(404).json({ message: 'User not found' });
    }
    if (username) {
        if (findUserByUsername(username) && findUserByUsername(username).id !== userId) {
            return res.status(400).json({ message: 'Event data updated' });
        }
        user.username = username;

    }
    if (password) {
        user.password = await bcrypt.hash(password, 10);
    }
    res.json({ message: 'User updated successfully' });
});

//allow users to delete events//

app.delete('/delete-user/:id', (req, res) => {
    const userId = parseInt(req.params.id, 10);
    const userIndex = users.findIndex(user => user.id === userId);
    if (userIndex === -1) {
        return res.status(404).json({ message: 'User not found' });
    }
    users.splice(userIndex, 1);
    res.json({ message: 'User deleted successfully' });
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

app.get('/', (req, res) => {
    res.send('Welcome to the User Management API');
});
