import { useEffect, useState } from "react";
import { StyleSheet, View, FlatList } from "react-native";
import { TextInput, Button, Card, Text } from "react-native-paper";
import {
  Conexao,
  createTable,
  inserirPaciente,
  selectPacientes,
  updatePaciente,
  deletePaciente,
} from "./Conf/Banco";

type Paciente = {
  ID: number;
  NOME: string;
  CPF: string;
  DIAGNOSTICO: string;
  SALA: string;
  IDADE: number;
};

export default function App() {
  const [db, setDb] = useState<any>(null);
  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);

  // Inputs
  const [nome, setNome] = useState("");
  const [cpf, setCpf] = useState("");
  const [diagnostico, setDiagnostico] = useState("");
  const [sala, setSala] = useState("");
  const [idade, setIdade] = useState("");

  useEffect(() => {
    async function init() {
      const database = await Conexao();
      setDb(database);
      await createTable(database);
      carregarPacientes(database);
    }
    init();
  }, []);

  async function carregarPacientes(database: any) {
    const data = await selectPacientes(database);
    setPacientes(data);
  }

  async function salvarPaciente() {
    if (!nome || !cpf) {
      alert("Nome e CPF são obrigatórios!");
      return;
    }

    if (editingId) {
      await updatePaciente(
        db,
        editingId,
        nome,
        cpf,
        diagnostico,
        sala,
        Number(idade)
      );
      setEditingId(null);
    } else {
      await inserirPaciente(db, nome, cpf, diagnostico, sala, Number(idade));
    }

    limparCampos();
    carregarPacientes(db);
  }

  function limparCampos() {
    setNome("");
    setCpf("");
    setDiagnostico("");
    setSala("");
    setIdade("");
  }

  async function editarPaciente(paciente: Paciente) {
    setEditingId(paciente.ID);
    setNome(paciente.NOME);
    setCpf(paciente.CPF);
    setDiagnostico(paciente.DIAGNOSTICO);
    setSala(paciente.SALA);
    setIdade(String(paciente.IDADE));
  }

  async function excluirPaciente(id: number) {
    await deletePaciente(db, id);
    carregarPacientes(db);
  }

  return (
    <View style={styles.container}>
      <Text variant="titleLarge" style={{ marginBottom: 10 }}>
        Cadastro de Pacientes
      </Text>

      <TextInput label="Nome" value={nome} onChangeText={setNome} style={styles.input} />
      <TextInput label="CPF" value={cpf} onChangeText={setCpf} style={styles.input} />
      <TextInput label="Diagnóstico" value={diagnostico} onChangeText={setDiagnostico} style={styles.input} />
      <TextInput label="Sala" value={sala} onChangeText={setSala} style={styles.input} />
      <TextInput
        label="Idade"
        value={idade}
        onChangeText={setIdade}
        keyboardType="numeric"
        style={styles.input}
      />

      <Button mode="contained" onPress={salvarPaciente} style={{ marginTop: 10 }}>
        {editingId ? "Atualizar" : "Inserir"}
      </Button>

      <FlatList
        data={pacientes}
        keyExtractor={(item) => item.ID.toString()}
        renderItem={({ item }) => (
          <Card style={styles.card}>
            <Card.Title title={item.NOME} subtitle={`CPF: ${item.CPF}`} />
            <Card.Content>
              <Text>Diagnóstico: {item.DIAGNOSTICO}</Text>
              <Text>Sala: {item.SALA}</Text>
              <Text>Idade: {item.IDADE}</Text>
            </Card.Content>
            <Card.Actions>
              <Button onPress={() => editarPaciente(item)}>Editar</Button>
              <Button onPress={() => excluirPaciente(item.ID)}>Excluir</Button>
            </Card.Actions>
          </Card>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#fff",
  },
  input: {
    marginBottom: 10,
  },
  card: {
    marginTop: 10,
  },
});
