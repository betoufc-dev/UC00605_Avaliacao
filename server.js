// ============================================================
// Avaliacao Final - API REST de Catalogo de Filmes e Series
// ============================================================
//
// Implementa este servidor do zero usando:
//
// - express
// - dotenv
// - mysql2/promise
//
// A base de dados, a tabela e os dados iniciais devem ser criados
// no MySQL Workbench com o ficheiro database.sql.
//
// Rotas obrigatorias:
//
// GET    /api/estado
// GET    /api/filmes
// GET    /api/filmes/:id
// POST   /api/filmes
// PUT    /api/filmes/:id
// PATCH  /api/filmes/:id/visto
// DELETE /api/filmes/:id
//
// Testa tudo no Postman, Thunder Client ou Bruno.


require("dotenv").config()

const express = require("express")
const app = express()
const path = require("path")

const mysql = require("mysql2/promise")
const PORT = 3000


const pool = mysql.createPool({
    host: process.env.DATABASE_HOST,
    port: Number(process.env.DATABASE_PORT || 3306),
    user: process.env.DATABASE_USER,
    password: process.env.DATABASE_PASSWORD,
    database: process.env.DATABASE_NAME,
  })



  app.use((req, res, next)=>{
    const hora = new Date().toLocaleTimeString("pt-PT")
    console.log(`[${hora}] ${req.method} ${req.url}`)
    next()
  })
   
     
  app.use(express.json())
   
   
    function validarFilmes(req, res, next) {
      const generosValidos = ["drama", "ficcao", "acao", "animacao", "terror", "comedia", "documentario"]
      const {titulo, realizador, genero, ano, tipo, avaliacao, visto} = req.body
   
      const tituloLimpo = String(titulo).trim()
      const realizadorLimpo = String(realizador).trim()
      const generoLimpo = String(genero).trim().toLowerCase()
      const anoNumero = Number(ano)
      const tipoLimpo = String(tipo).trim().toLowerCase()
      const avaliacaoNumero = Number(avaliacao)
      const vistoBooleano = Boolean(visto)
      const anoAtual = new Date().getFullYear()
   
      if (tituloLimpo.length < 2 || tituloLimpo.length > 200) {
        return res.status(400).json({erro: "Título obrigatório (entre 2 e 200 caracteres)"})
      }
      if (realizadorLimpo.length === 0 || realizadorLimpo.length > 200) {
        return res.status(400).json({erro: "Realizador obrigatório (entre 1 e 200 caracteres)"})
      }
      if (!generosValidos.includes(generoLimpo)) {
        return res.status(400).json({erro: "Genero inválido"})
      }
      if (anoNumero < 1900 || anoNumero > anoAtual) {
        return res.status(400).json({erro: `Ano inválido (entre 1900 e ${anoAtual}`})
      }
   
      req.body = {
        titulo: tituloLimpo,
        realizador: realizadorLimpo,
        genero: generoLimpo,
        ano: anoNumero,
        tipo: tipoLimpo,
        avaliacao: avaliacaoNumero,
        visto: vistoBooleano
      }
      next()
    }


app.get('/api/estado', (req, res) => {
  res.json({
    mensagem: 'API ativa'
  });
});

    //| GET | `/api/filmes` | Listar todos os filmes | 200 |
 
app.get("/api/filmes", async (req,res) =>{
    const query = "SELECT * FROM filmes "
    const [filmes] = await pool.execute(query)
    
    res.status(200).json(filmes)
  })
 
   //| GET | `/api/filmes/:id` | Obter filme por ID | 200 / 404 |
 
   app.get("/api/filmes/:id", async (req,res) =>{
    const id = Number(req.params.id)
    const query = "SELECT * FROM filmes WHERE id = ?"
    const [filme] = await pool.execute(query, [id])
    if (filme.length === 0){
        return res.status(404).json({mensagem: "Este filme não existe!"})
    }
   
    res.status(200).json(filme[0])
  })
 
// | POST | `/api/filmes` | Adicionar novo filme | 201 / 400 |
 
  app.post("/api/filmes", validarFilmes, async (req,res) =>{
    const {titulo, realizador, genero, ano, tipo, avaliacao, visto} = req.body
    if (!titulo || !realizador || !genero || !ano){
        return res.status(400).json({erro: "Preencher campos obrigatórios"})
    }
    const query ="INSERT INTO filmes (titulo, realizador, genero, ano, tipo, avaliacao, visto) VALUES (?,?,?,?,?,?,?)"
    const [resposta] = await pool.execute(query, [titulo, realizador, genero, ano, tipo, avaliacao, visto])
    res.status(201).json({mensagem: "Filme criado com sucesso!"})
  })
 
// | PUT | `/api/filmes/:id` | Atualizar filme   | 200 / 404 / 400 |
 
  app.put("/api/filmes/:id", validarFilmes, async (req,res) =>{
    const id = Number(req.params.id)
    const query = "SELECT * FROM filmes WHERE id = ?"
    const [filme] = await pool.execute(query, [id])
    if (filme.length === 0){
        return res.status(404).json({mensagem: "Este filme não existe!"})
    }
    const {titulo, realizador, genero, ano, tipo, avaliacao, visto} = req.body
    if (!titulo || !realizador || !genero || !ano){
        return res.status(400).json({erro: "Preencher campos obrigatórios"})
    }
    const query2 = "UPDATE filmes SET titulo = ?, realizador = ?, genero = ?, ano = ?, tipo = ?, avaliacao = ?, visto = ? WHERE id = ?"
    const [resultado] = await pool.execute(query2, [titulo, realizador, genero, ano, tipo, avaliacao, visto, id])
    res.status(200).json({mensagem: "Filme alterado com sucesso"})
  })
 
  //| PATCH | `/api/filmes/:id/visto` | Alternar visto | 200 / 404 |
 
  app.patch("/api/filmes/:id/visto", async (req,res) =>{
    const id = Number(req.params.id)
    const query = "SELECT * FROM filmes WHERE id = ?"
    const [filme] = await pool.execute(query, [id])
    if (filme.length === 0){
        return res.status(404).json({mensagem: "Filme não existe!"})
    }
    console.log(filme[0].visto)
 
    const novoValor = !filme[0].visto
    const query2 = "UPDATE filmes SET visto = ? WHERE id = ?"
    await pool.execute(query2,[novoValor, id])
   
  
  res.status(200).json({mensagem: `Visto`})
  
  })
 
  // | DELETE | `/api/filmes/:id` | Apagar filme | 204 / 404 |
 
  app.delete("/api/filmes/:id", async (req,res) =>{
    const id = Number(req.params.id)
    const query = "SELECT * FROM filmes WHERE id = ?"
    const [filme] = await pool.execute(query, [id])
    if (filme.length === 0){
      return res.status(404).json({erro: "filme não encontrado"})
    }
 
    const query2 = "DELETE FROM filmes WHERE id = ?"
    const [resposta] = await pool.execute(query2,[id])
    
 
    res.status(200).json({mensagem: "filme eliminado com sucesso!"})
  })
 

app.use((req,res)=>{
  res.status(404).json({erro: "Rota não encontrada!", rota: req.url})
})

app.use((erro, req, res, next)=>{
  console.log("Erro: ", erro.mensagem )
  res.status(500).json({erro: "Erro no servidor!", rota: req.url, req: req.method})
})
 
 
 
app.listen(PORT, async ()=>{
    console.log(`O servidor está a rolar na porta ${PORT}`)
try {
    await pool.execute("SELECT 1")
    console.log("Ligada à base de dados")
} catch (error) {
    console.log(error)
}
  
})

