const express = require('express');
const http = require('http');
const{Server} = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());
const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin:"http://localhost:3000",
        methods:["GET", "POST"]
    }
});

app.get('/', (req,res)=>{
    res.send({ok:true, message:"Socket.io server is running"})
});

io.on('connection', (socket)=>{
    console.log("New socket connected", socket.id);

    socket.on('join',({name,room})=>{
        if(!name || !room) return;

        socket.join(room);
        console.log(`${name} has joined  ${room}`)

        socket.emit('message', {user:'system', text:`welcome to the ${room}, ${name}`});

        socket.broadcast.to(room).emit('message', {user:'system', text:`${name} has been joined the room ${room}`})

        socket.on('sendMessage', (msg)=>{
            if(!msg) return;

            io.to(room).emit('message', {user:name, text:msg});
        });

        socket.on('disconnect',()=>{
            console.log(`${name} disconnected from ${room}`);
            io.to(room).emit('message', {user:'system', text:`${name} left the room`});
        });
    });
})

const PORT = process.env.PORT || 4000;
server.listen(PORT,()=>{
    console.log(`chat server is running on the port ${PORT}`);
    
});