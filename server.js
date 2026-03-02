const express = require('express');
const mysql = require('mysql2');
const multer = require('multer');
const {parse} = require('csv-parse');
const fs = require('fs');
const { error } = require('console');


const {MongoClient} = require('mongodb');
const {create} = require('domain')
const uri = 'mongodb://localhost:27017';
const client = new MongoClient(uri);


const app = express();
const upload = multer({dest: 'uploads/'});

app.use(express.json());


let logsCollection;
async function connectDB() {
    try{
        await client.connect();
        console.log('conectado');

        const db = client.db('app');

        logsCollection=db.collection('historial');
        console.log('historial creado');
    }
    catch(error){
    console.log(error);
    }
}
connectDB();


async function guardarLog(method,path) {
    try{
        const documento ={
            descripcion: `method:${method}, path:${path}`,
            fecha: new Date()
        };

        await logsCollection.insertOne(documento);
        console.log('log registrado');
    }
    catch(err){
        console.log('no se puedo guardar', err)

    }
}



const conection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'scORHWprCvp26Gz1zwPQgSsokHyPC2-pw',
    database: 'simulacro'
});




conection.connect((err) =>{
    if (err){
        console.log(`error en ${err}`);
    }
    else{
        console.log('conexion correcta');
    }
});

/*
app.get('/productos', (req,res)=>{
    conection.query('SELECT * FROM productos',(err,result)=>{
    if(err){
    res.status(500).json({ error: 'Error al consultar la base de datos' })
    }
    else{
    res.json(result)
    }
    });
});
*/

app.post('/clientes', upload.single('archivo'),(req,res)=>{
    const rows =[];
    fs.createReadStream(req.file.path)
    .pipe(parse({columns: true}))
    .on('data',row => rows.push(row))
    .on('end', ()=>{
        const valores = rows.map(row=>[ row.cliente_nombre , row.cliente_email])
        conection.query('INSERT INTO clientes (cliente_nombre, cliente_email) VALUES ?', [valores], (err,result)=>{
            if(err){
                fs.unlink(req.file.path, (err) => { if (err) console.log('Error al borrar el archivo:', err); })
                console.log('el error es', err)
                res.status(500).json({ error: 'Error al consultar la base de datos'})
            }
            else{
                fs.unlink(req.file.path, (err) => { if (err) console.log('Error al borrar el archivo:', err); })
                
                guardarLog(req.method, req.path)
                res.json(result)
            }
        })
    })
})



app.post('/categorias', upload.single('archivo'),(req,res)=>{
    const rows =[];
    fs.createReadStream(req.file.path)
    .pipe(parse({columns: true}))
    .on('data',row => rows.push(row))
    .on('end', ()=>{
        const valores = rows.map(row=>[ row.categoria])
        conection.query('INSERT INTO categorias (categoria) VALUES ?', [valores], (err,result)=>{
            if(err){
                fs.unlink(req.file.path, (err) => { if (err) console.log('Error al borrar el archivo:', err); })
                console.log('el error es', err)
                res.status(500).json({ error: 'Error al consultar la base de datos'})
            }
            else{
                fs.unlink(req.file.path, (err) => { if (err) console.log('Error al borrar el archivo:', err); })
                guardarLog(req.method, req.path)
                res.json(result)
            }
        })
    })
})


app.post('/producto', upload.single('archivo'),(req,res)=>{
    const rows =[];
    fs.createReadStream(req.file.path)
    .pipe(parse({columns: true}))
    .on('data',row => rows.push(row))
    .on('end', ()=>{
        const valores = rows.map(row=>[row.producto_nombre, row.precio_unitario, row.id_categoria])
        conection.query('INSERT INTO productos (producto_nombre, precio_unitario, id_categoria) VALUES ?', [valores], (err,result)=>{
            if(err){
                fs.unlink(req.file.path, (err) => { if (err) console.log('Error al borrar el archivo:', err); })
                console.log('el error es', err)
                res.status(500).json({ error: 'Error al consultar la base de datos'})
            }
            else{
                fs.unlink(req.file.path, (err) => { if (err) console.log('Error al borrar el archivo:', err); })
                guardarLog(req.method, req.path)
                res.json(result)
            }
        })
    })
})

app.post('/ordenes', upload.single('archivo'),(req,res)=>{
    const rows =[];
    fs.createReadStream(req.file.path)
    .pipe(parse({columns: true}))
    .on('data',row => rows.push(row))
    .on('end', ()=>{
        const valores = rows.map(row=>[row.orden_id, row.fecha, row.id_cliente])
        conection.query('INSERT INTO ordenes (orden_id, fecha, id_cliente) VALUES ?', [valores], (err,result)=>{
            if(err){
                fs.unlink(req.file.path, (err) => { if (err) console.log('Error al borrar el archivo:', err); })
                console.log('el error es', err)
                res.status(500).json({ error: 'Error al consultar la base de datos'})
            }
            else{
                fs.unlink(req.file.path, (err) => { if (err) console.log('Error al borrar el archivo:', err); })
                guardarLog(req.method, req.path)
                res.json(result)
            }
        })
    })
})


app.post('/detalle', upload.single('archivo'),(req,res)=>{
    const rows =[];
    fs.createReadStream(req.file.path)
    .pipe(parse({columns: true}))
    .on('data',row => rows.push(row))
    .on('end', ()=>{
        const valores = rows.map(row=>[row.orden_id, row.producto_id, row.cantidad, row.precio_unitario])
        conection.query('INSERT INTO detalle_orden (orden_id, producto_id, cantidad, precio_unitario) VALUES ?', [valores], (err,result)=>{
            if(err){
                fs.unlink(req.file.path, (err) => { if (err) console.log('Error al borrar el archivo:', err); })
                console.log('el error es', err)
                res.status(500).json({ error: 'Error al consultar la base de datos'})
            }
            else{
                fs.unlink(req.file.path, (err) => { if (err) console.log('Error al borrar el archivo:', err); })
                guardarLog(req.method, req.path)
                res.json(result)
            }
        })
    })
})


app.get('/logs', async(req,res)=>{
    try{
        const historial = await logsCollection.find().sort({fecha : -1}).toArray()
        res.json(historial)
    }
    catch(error){
        res.status(500).json({error:'Error al consultar la base de datos'})
        console.log(error)
    }
})





app.listen(3000, ()=>{
    console.log('servidor abierto en http://localhost:3000');
});


