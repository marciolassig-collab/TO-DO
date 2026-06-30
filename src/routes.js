const express = require("express");
const { middlewareDeAutenticacao } = require("./middlewares");
const { connectDB } = require("./data/database"); 

const router = express.Router();

// Listar todas as tarefas
router.get("/todos", middlewareDeAutenticacao, async (req, res) => {
    try {
        const db = await connectDB();

        const todos = await db.all("SELECT * FROM todos");

        return res.status(200).json({
            tarefas: todos
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: "Erro ao buscar tarefas."
        });
    }
});

// Criar uma tarefa
router.post("/todos", middlewareDeAutenticacao, async (req, res) => {
    try {
        const db = await connectDB();

        const { titulo, descricao } = req.body;

        if (!titulo) {
            return res.status(400).json({
                mensagem: "Título é obrigatório."
            });
        }

        const tarefaExistente = await db.get(
            "SELECT * FROM todos WHERE titulo = ?",
            [titulo]
        );

        if (tarefaExistente) {
            return res.status(400).json({
                mensagem: "Essa tarefa já existe."
            });
        }

        await db.run(
            `INSERT INTO todos (titulo, descricao, feito)
             VALUES (?, ?, ?)`,
            [titulo, descricao || "", false]
        );

        return res.status(201).json({
            mensagem: "Tarefa criada com sucesso!"
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: "Erro ao criar tarefa."
        });
    }
});

// Atualizar uma tarefa
router.put("/todos/:id", middlewareDeAutenticacao, async (req, res) => {
    try {
        const db = await connectDB();

        const { id } = req.params;
        const { titulo, descricao, feito } = req.body;

        const tarefa = await db.get(
            "SELECT * FROM todos WHERE id = ?",
            [id]
        );

        if (!tarefa) {
            return res.status(404).json({
                mensagem: "Tarefa não encontrada."
            });
        }

        await db.run(
            `UPDATE todos
             SET titulo = ?, descricao = ?, feito = ?
             WHERE id = ?`,
            [
                titulo ?? tarefa.titulo,
                descricao ?? tarefa.descricao,
                feito ?? tarefa.feito,
                id
            ]
        );

        const tarefaAtualizada = await db.get(
            "SELECT * FROM todos WHERE id = ?",
            [id]
        );

        return res.status(200).json({
            mensagem: "Tarefa atualizada com sucesso!",
            tarefaAtualizada
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: "Erro ao atualizar tarefa."
        });
    }
});

// Deletar uma tarefa
router.delete("/todos/:id", middlewareDeAutenticacao, async (req, res) => {
    try {
        const db = await connectDB();

        const { id } = req.params;

        const tarefa = await db.get(
            "SELECT * FROM todos WHERE id = ?",
            [id]
        );

        if (!tarefa) {
            return res.status(404).json({
                mensagem: "Tarefa não encontrada."
            });
        }

        await db.run(
            "DELETE FROM todos WHERE id = ?",
            [id]
        );

        return res.status(200).json({
            mensagem: "Tarefa deletada com sucesso."
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: "Erro ao deletar tarefa."
        });
    }
});

module.exports = router;