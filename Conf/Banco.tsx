import * as SQLite from "expo-sqlite";

// Abre a conexão com o banco
export async function Conexao() {
  return SQLite.openDatabaseAsync("PAM2");
}

// Cria tabela PACIENTES
export async function createTable(db: SQLite.SQLiteDatabase) {
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS PACIENTES (
      ID INTEGER PRIMARY KEY AUTOINCREMENT,
      NOME TEXT NOT NULL,
      CPF TEXT UNIQUE NOT NULL,
      DIAGNOSTICO TEXT,
      SALA TEXT,
      IDADE INTEGER
    );
  `);
}

// Inserir paciente
export async function inserirPaciente(
  db: SQLite.SQLiteDatabase,
  nome: string,
  cpf: string,
  diagnostico: string,
  sala: string,
  idade: number
) {
  await db.runAsync(
    "INSERT INTO PACIENTES (NOME, CPF, DIAGNOSTICO, SALA, IDADE) VALUES (?, ?, ?, ?, ?)",
    [nome, cpf, diagnostico, sala, idade]
  );
}

// Selecionar todos
export async function selectPacientes(db: SQLite.SQLiteDatabase) {
  return await db.getAllAsync("SELECT * FROM PACIENTES");
}

// Selecionar por ID
export async function selectPacienteId(db: SQLite.SQLiteDatabase, id: number) {
  return await db.getFirstAsync("SELECT * FROM PACIENTES WHERE ID = ?", [id]);
}

// Atualizar paciente
export async function updatePaciente(
  db: SQLite.SQLiteDatabase,
  id: number,
  nome: string,
  cpf: string,
  diagnostico: string,
  sala: string,
  idade: number
) {
  await db.runAsync(
    "UPDATE PACIENTES SET NOME = ?, CPF = ?, DIAGNOSTICO = ?, SALA = ?, IDADE = ? WHERE ID = ?",
    [nome, cpf, diagnostico, sala, idade, id]
  );
}

// Deletar paciente
export async function deletePaciente(db: SQLite.SQLiteDatabase, id: number) {
  await db.runAsync("DELETE FROM PACIENTES WHERE ID = ?", [id]);
}
