import React, { useEffect, useRef, useState } from "react";
import { View, Text, Button, StyleSheet } from "react-native";

import api from "./axios/axios";

const HomeScreen = () => {
  const [stateLED, setStateLED] = useState({ value: null });
  const [luminosidade, setLuminosidade] = useState(null);

  const [modoAutomatico, setModoAutomatico] = useState(false);
  const [limiteLuz, setLimiteLuz] = useState(50);

  const [mensagem, setMensagem] = useState("Sincronizando...");
  const [enviando, setEnviando] = useState(false);

  const ocupado = useRef(false);

  // Consulta todos os feeds
  async function atualizarDados() {
    if (ocupado.current) return;

    ocupado.current = true;

    try {
      const [respostaLED, respostaLDR, respostaModo, respostaLimite] =
        await Promise.all([
          api.getLED(),
          api.getLuminosidade(),
          api.getModoAutomatico(),
          api.getLimiteLuz(),
        ]);

      const valorLED = String(respostaLED.data.value).trim().toLowerCase();

      const valorLDR = Number(respostaLDR.data.value);

      const valorModo = String(respostaModo.data.value).trim().toLowerCase();

      const valorLimite = Number(respostaLimite.data.value);

      if (valorLED === "true" || valorLED === "false") {
        setStateLED({ value: valorLED === "true" });
      }

      if (Number.isFinite(valorLDR) && valorLDR >= 0 && valorLDR <= 100) {
        setLuminosidade(valorLDR);
      }

      if (valorModo === "true" || valorModo === "false") {
        setModoAutomatico(valorModo === "true");
      }

      if (
        Number.isFinite(valorLimite) &&
        valorLimite >= 0 &&
        valorLimite <= 100
      ) {
        setLimiteLuz(valorLimite);
      }

      setMensagem("Dados sincronizados");
    } catch (error) {
      setMensagem("Não foi possível consultar os feeds.");
    } finally {
      ocupado.current = false;
    }
  }

  // Sincronização automática
  useEffect(() => {
    atualizarDados();

    const intervalo = setInterval(atualizarDados, 3000);

    return () => clearInterval(intervalo);
  }, []);

  // Controle manual do LED
  async function ledToggle() {
    if (ocupado.current || stateLED.value === null || modoAutomatico) return;

    ocupado.current = true;
    setEnviando(true);

    const novoEstado = !stateLED.value;

    try {
      await api.toggleLED({
        value: String(novoEstado),
      });

      setStateLED({ value: novoEstado });
      setMensagem("Comando enviado");
    } catch (error) {
      setMensagem("Não foi possível enviar o comando.");
    } finally {
      ocupado.current = false;
      setEnviando(false);
    }
  }

  // Ativar ou desativar modo automático
  async function alternarModoAutomatico() {
    if (ocupado.current) return;

    ocupado.current = true;
    setEnviando(true);

    const novoModo = !modoAutomatico;

    try {
      await api.toggleModoAutomatico({
        value: String(novoModo),
      });

      setModoAutomatico(novoModo);

      setMensagem(novoModo ? "Modo automático ativado" : "Modo manual ativado");
    } catch (error) {
      setMensagem("Não foi possível alterar o modo.");
    } finally {
      ocupado.current = false;
      setEnviando(false);
    }
  }

  // Alterar limite de luminosidade
  async function alterarLimite(valor) {
    if (ocupado.current || enviando) return;

    const novoLimite = Math.max(0, Math.min(100, limiteLuz + valor));

    if (novoLimite === limiteLuz) return;

    ocupado.current = true;
    setEnviando(true);

    try {
      await api.atualizarLimiteLuz({
        value: String(novoLimite),
      });

      setLimiteLuz(novoLimite);
      setMensagem("Limite de luminosidade atualizado");
    } catch (error) {
      setMensagem("Não foi possível atualizar o limite.");
    } finally {
      ocupado.current = false;
      setEnviando(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Controle de iluminação IoT</Text>

      {/* ESTADO DO LED */}
      <View style={styles.card}>
        <Text style={styles.subtitulo}>Estado do LED</Text>

        <Text style={styles.texto}>
          {stateLED.value === null
            ? "Aguardando leitura"
            : stateLED.value
              ? "Ligado"
              : "Desligado"}
        </Text>

        <Button
          title={
            modoAutomatico
              ? "Controle automático ativo"
              : stateLED.value
                ? "Desligar LED"
                : "Ligar LED"
          }
          onPress={ledToggle}
          disabled={enviando || modoAutomatico || stateLED.value === null}
          color="#164E82"
        />
      </View>

      {/* LUMINOSIDADE */}
      <View style={styles.card}>
        <Text style={styles.subtitulo}>Luminosidade ambiente</Text>

        <Text style={styles.valor}>
          {luminosidade === null ? "--" : `${luminosidade}%`}
        </Text>
      </View>

      {/* MODO AUTOMÁTICO */}
      <View style={styles.card}>
        <Text style={styles.subtitulo}>Modo de funcionamento</Text>

        <Text style={styles.texto}>
          {modoAutomatico ? "Automático" : "Manual"}
        </Text>

        <Button
          title={
            modoAutomatico
              ? "Desativar modo automático"
              : "Ativar modo automático"
          }
          onPress={alternarModoAutomatico}
          disabled={enviando}
          color={modoAutomatico ? "#B45309" : "#15803D"}
        />
      </View>

      {/* LIMITE DE LUMINOSIDADE */}
      <View style={styles.card}>
        <Text style={styles.subtitulo}>Limite de luminosidade</Text>

        <Text style={styles.valor}>{limiteLuz}%</Text>

        <View style={styles.controles}>
          <View style={styles.botao}>
            <Button
              title="-"
              onPress={() => alterarLimite(-5)}
              disabled={enviando || limiteLuz <= 0}
              color="#164E82"
            />
          </View>

          <View style={styles.botao}>
            <Button
              title="+"
              onPress={() => alterarLimite(5)}
              disabled={enviando || limiteLuz >= 100}
              color="#164E82"
            />
          </View>
        </View>

        <Text style={styles.legenda}>
          Utilize os botões para alterar o limite em 5%.
        </Text>

        <Text style={styles.legenda}>
          O LED será controlado automaticamente conforme esse limite.
        </Text>
      </View>

      {/* MENSAGEM */}
      <Text style={styles.mensagem}>{mensagem}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
    gap: 16,
    backgroundColor: "#F4F6F9",
  },

  titulo: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#172B40",
    marginBottom: 8,
  },

  card: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 10,
    gap: 12,
  },

  subtitulo: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#172B40",
  },

  texto: {
    fontSize: 18,
    color: "#172B40",
  },

  valor: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#164E82",
  },

  controles: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 20,
  },

  botao: {
    width: 90,
  },

  legenda: {
    fontSize: 13,
    color: "#64748B",
  },

  mensagem: {
    fontSize: 14,
    color: "#334155",
    textAlign: "center",
  },
});

export default HomeScreen;
