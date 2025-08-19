import React, { useEffect, useState } from "react";
import { View, FlatList, StyleSheet, Alert } from "react-native";
import { Text, Button, TextInput, IconButton, Card } from "react-native-paper";
import { StatusBar } from "expo-status-bar";
import {
  Conexao,
  createTable,
  inserirUsuario,
  selectUsuario,
  updateUsuario,
  deleteUsuario,
} from "./Conf/Banco";

type Usuario = {
  ID_US: number;
  NOME_US: string;
  EMAIL_US: string;
};

export default function App() {
  const [db, setDb] = useState<any>(null);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [nome, setNome] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [editId, setEditId] = useState<number | null>(null);

  // Inicializa banco e carrega usuários
  useEffect(() => {
    async function init() {
      const database = await Conexao();
      setDb(database);
      await createTable(database);
      carregarUsuarios(database);
    }
    init();
  }, []);

  async function carregarUsuarios(database = db) {
    if (!database) return;
    const lista = (await selectUsuario(database)) as Usuario[];
    setUsuarios(lista);
  }

  async function salvarUsuario() {
    if (!nome || !email) {
      Alert.alert("Erro", "Preencha todos os campos!");
      return;
    }

    const emailRegex = /\S+@\S+\.\S+/;
    if (!emailRegex.test(email)) {
      Alert.alert("Erro", "Digite um e-mail válido!");
      return;
    }

    if (editId) {
      await updateUsuario(db, editId, nome, email);
      setEditId(null);
    } else {
      await inserirUsuario(db, nome, email);
    }

    setNome("");
    setEmail("");
    carregarUsuarios();
  }

  function editarUsuario(usuario: Usuario) {
    setNome(usuario.NOME_US);
    setEmail(usuario.EMAIL_US);
    setEditId(usuario.ID_US);
  }

  async function excluirUsuario(id: number) {
    await deleteUsuario(db, id);
    carregarUsuarios();
  }

  const renderItem = ({ item }: { item: Usuario }) => (
    <Card style={styles.card} mode="outlined">
      <Card.Content>
        <Text style={styles.nome}>{item.NOME_US}</Text>
        <Text>{item.EMAIL_US}</Text>
      </Card.Content>
      <Card.Actions>
        <IconButton
          icon="pencil"
          color="#1976D2"
          size={20}
          onPress={() => editarUsuario(item)}
        />
        <IconButton
          icon="delete"
          color="#D32F2F"
          size={20}
          onPress={() => excluirUsuario(item.ID_US)}
        />
      </Card.Actions>
    </Card>
  );

  return (
    <View style={styles.container}>
      <TextInput
        label="Nome"
        value={nome}
        mode="outlined"
        onChangeText={setNome}
        style={styles.input}
      />
      <TextInput
        label="Email"
        value={email}
        mode="outlined"
        onChangeText={setEmail}
        style={styles.input}
      />
      <Button mode="contained" onPress={salvarUsuario} style={styles.button}>
        {editId ? "Atualizar Usuário" : "Adicionar Usuário"}
      </Button>

      <FlatList
        data={usuarios}
        keyExtractor={(item) => item.ID_US.toString()}
        renderItem={renderItem}
        style={styles.lista}
      />

      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#fff",
  },
  input: {
    marginBottom: 10,
  },
  button: {
    marginBottom: 20,
  },
  lista: {
    flex: 1,
  },
  card: {
    marginBottom: 10,
  },
  nome: {
    fontWeight: "bold",
    fontSize: 16,
  },
});
