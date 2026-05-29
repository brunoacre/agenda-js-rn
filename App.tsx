import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  Button,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Alert
} from 'react-native';

// @ts-ignore
import {
  obterRotuloDoMes,
  obterDiasNoMes,
  formatarDataParaChave,
  formatarDataParaExibicao,
  ehHoje,
  ehMesmoDia,
  adicionarCompromisso,
  obterCompromissosDaData
} from './service/agenda.servico';

export default function App() {
  const [dataMesAtual, setDataMesAtual] = useState<Date>(new Date());
  const [dataSelecionada, setDataSelecionada] = useState<Date>(new Date());
  const [compromissos, setCompromissos] = useState<any[]>([]);
  const [campoHorario, setCampoHorario] = useState<string>('');
  const [campoDescricao, setCampoDescricao] = useState<string>('');

  const ano = dataMesAtual.getFullYear();
  const mes = dataMesAtual.getMonth();

  const dias = obterDiasNoMes(ano, mes);
  const indicePrimeiroDia = new Date(ano, mes, 1).getDay();
  const diasVazios = Array.from({ length: indicePrimeiroDia }, (_, i) => i);

  const chaveDataSelecionada = formatarDataParaChave(dataSelecionada);
  const compromissosFiltrados = obterCompromissosDaData(compromissos, chaveDataSelecionada);

  const lidarMesAnterior = () => {
    setDataMesAtual(anterior => {
      const novaData = new Date(anterior);
      novaData.setMonth(novaData.getMonth() - 1);
      return novaData;
    });
  };

  const lidarProximoMes = () => {
    setDataMesAtual(anterior => {
      const novaData = new Date(anterior);
      novaData.setMonth(novaData.getMonth() + 1);
      return novaData;
    });
  };

  const lidarSalvar = () => {
    if (!campoHorario.trim() || !campoDescricao.trim()) {
      Alert.alert("Erro", "Por favor, preencha o horário e a descrição!");
      return;
    }

    const listaAtualizada = adicionarCompromisso(
      compromissos,
      chaveDataSelecionada,
      campoHorario.trim(),
      campoDescricao.trim()
    );
    setCompromissos(listaAtualizada);
    setCampoHorario('');
    setCampoDescricao('');
  };

  const diasDaSemana = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.tituloApp}>Agenda Diária</Text>

        {/* NAVEGAÇÃO DE MESES */}
        <View style={styles.cabecalhoMes}>
          <Button title="Anterior" onPress={lidarMesAnterior} color="#333" />
          <Text style={styles.rotuloMes}>{obterRotuloDoMes(dataMesAtual)}</Text>
          <Button title="Próximo" onPress={lidarProximoMes} color="#333" />
        </View>

        {/* CABEÇALHO DOS DIAS DA SEMANA */}
        <View style={styles.containerDiasDaSemana}>
          {diasDaSemana.map(dia => (
            <Text key={dia} style={styles.textoDiaDaSemana}>
              {dia}
            </Text>
          ))}
        </View>

        {/* GRADE DO CALENDÁRIO */}
        <View style={styles.containerGrade}>
          {/* DIAS VAZIOS (PADDING) */}
          {diasVazios.map(valor => (
            <View key={`vazio-${valor}`} style={styles.celulaDiaVazia} />
          ))}

          {/* DIAS REAIS */}
          {dias.map((dataDia: Date) => {
            const ehDiaHoje = ehHoje(dataDia);
            const ehDiaSelecionado = ehMesmoDia(dataDia, dataSelecionada);

            let estiloCelula = [styles.celulaDia];
            let estiloTexto = [styles.textoDia];

            if (ehDiaHoje) {
              estiloCelula.push(styles.celulaHoje);
              estiloTexto.push(styles.textoHoje);
            } else if (ehDiaSelecionado) {
              estiloCelula.push(styles.celulaSelecionada);
              estiloTexto.push(styles.textoSelecionado);
            }

            return (
              <TouchableOpacity
                key={dataDia.toISOString()}
                style={estiloCelula}
                onPress={() => setDataSelecionada(dataDia)}
              >
                <Text style={estiloTexto}>{dataDia.getDate()}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* EXIBIÇÃO DA DATA SELECIONADA */}
        <View style={styles.divisor} />
        <Text style={styles.tituloDataSelecionada}>
          Data Selecionada: {formatarDataParaExibicao(chaveDataSelecionada)}
        </Text>

        {/* FORMULÁRIO */}
        <View style={styles.containerFormulario}>
          <Text style={styles.rotuloFormulario}>Novo Compromisso:</Text>
          <TextInput
            style={styles.campoTexto}
            placeholder="Horário (ex: 14:00)"
            value={campoHorario}
            onChangeText={setCampoHorario}
          />
          <TextInput
            style={styles.campoTexto}
            placeholder="Descrição do Compromisso"
            value={campoDescricao}
            onChangeText={setCampoDescricao}
          />
          <Button title="Salvar" onPress={lidarSalvar} color="#007AFF" />
        </View>

        {/* LISTAGEM DE COMPROMISSOS */}
        <View style={styles.divisor} />
        <Text style={styles.tituloListagem}>Compromissos do Dia:</Text>
        
        {compromissosFiltrados.length === 0 ? (
          <Text style={styles.textoVazio}>Nenhum compromisso para este dia.</Text>
        ) : (
          compromissosFiltrados.map((comp: any) => (
            <View key={comp.id} style={styles.itemCompromisso}>
              <Text style={styles.textoItemCompromisso}>
                {formatarDataParaExibicao(comp.date)} - {comp.time} - {comp.description}
              </Text>
            </View>
          ))
        )}
      </ScrollView>
      <StatusBar style="auto" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: 40,
  },
  scrollContainer: {
    padding: 25,
  },
  tituloApp: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  cabecalhoMes: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  rotuloMes: {
    fontSize: 18,
    fontWeight: '600',
  },
  containerDiasDaSemana: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  textoDiaDaSemana: {
    width: '14.28%',
    textAlign: 'center',
    fontWeight: 'bold',
    fontSize: 12,
    color: '#666',
  },
  containerGrade: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  celulaDia: {
    width: '14.28%',
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#eee',
  },
  celulaDiaVazia: {
    width: '14.28%',
    height: 40,
  },
  textoDia: {
    fontSize: 14,
    color: '#333',
  },
  celulaHoje: {
    backgroundColor: '#007AFF', // Destacado em azul como solicitado
  },
  textoHoje: {
    color: '#fff',
    fontWeight: 'bold',
  },
  celulaSelecionada: {
    backgroundColor: '#e0e0e0', // Destaque cinza para a data selecionada na agenda
    borderColor: '#333',
  },
  textoSelecionado: {
    color: '#000',
    fontWeight: '600',
  },
  divisor: {
    height: 1,
    backgroundColor: '#ccc',
    marginVertical: 20,
  },
  tituloDataSelecionada: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  containerFormulario: {
    backgroundColor: '#f9f9f9',
    padding: 15,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  rotuloFormulario: {
    fontWeight: 'bold',
    marginBottom: 10,
  },
  campoTexto: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 8,
    marginBottom: 10,
    borderRadius: 4,
    backgroundColor: '#fff',
  },
  tituloListagem: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  textoVazio: {
    fontStyle: 'italic',
    color: '#999',
    textAlign: 'center',
    marginTop: 10,
  },
  itemCompromisso: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  textoItemCompromisso: {
    fontSize: 14,
    color: '#333',
  },
});
