import { useEffect, useRef, useState } from "react";
import api from "./api/adaFruit";
import "./App.css";

function App() {
  const [estadoLed, setEstadoLed] = useState(null);
  const [luminosidade, setLuminosidade] = useState(null);
  const [modoAutomatico, setModoAutomatico] = useState(null);
  const [limiteLuz, setLimiteLuz] = useState(50);

  const [mensagem, setMensagem] = useState("Sincronizando...");
  const [enviando, setEnviando] = useState(false);

  const ocupado = useRef(false);

  async function atualizarDados() {
    if (ocupado.current) return;
    ocupado.current = true;

    try {
      const respostaLED = await api.getLED();
      const respostaLDR = await api.getLuminosidade();
      const respostaModo = await api.getModoAutomatico();
      const respostaLimite = await api.getLimiteLuz();

      const valorLED = String(respostaLED.data.value).trim().toLowerCase();
      const valorLDR = Number(respostaLDR.data.value);
      const valorModo = String(respostaModo.data.value).trim().toLowerCase();
      const valorLimite = Number(respostaLimite.data.value);

      if (valorLED === "true" || valorLED === "false") {
        setEstadoLed(valorLED === "true");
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
    }

    ocupado.current = false;
  }

  useEffect(() => {
    atualizarDados();
    const intervalo = setInterval(atualizarDados, 3000);
    return () => clearInterval(intervalo);
  }, []);

  async function alternarLed() {
    if (ocupado.current || estadoLed === null || modoAutomatico === true)
      return;

    ocupado.current = true;
    setEnviando(true);

    const novoEstado = !estadoLed;

    try {
      await api.toggleLED({ value: String(novoEstado) });
      setEstadoLed(novoEstado);
      setMensagem("Comando enviado");
    } catch (error) {
      setMensagem("Não foi possível enviar o comando.");
    }

    ocupado.current = false;
    setEnviando(false);
  }

  async function alternarAutomatico() {
    if (ocupado.current || modoAutomatico === null) return;

    ocupado.current = true;
    setEnviando(true);

    const novoModo = !modoAutomatico;

    try {
      await api.toggleModoAutomatico({ value: String(novoModo) });
      setModoAutomatico(novoModo);
      setMensagem("Modo automático atualizado");
    } catch (error) {
      setMensagem("Não foi possível alterar o modo.");
    }

    ocupado.current = false;
    setEnviando(false);
  }

  async function alterarLimite(valor) {
    if (ocupado.current) return;

    const novoLimite = Math.max(0, Math.min(100, limiteLuz + valor));

    if (novoLimite === limiteLuz) return;

    ocupado.current = true;
    setEnviando(true);

    try {
      await api.atualizarLimiteLuz({ value: String(novoLimite) });
      setLimiteLuz(novoLimite);
      setMensagem("Limite atualizado");
    } catch (error) {
      setMensagem("Não foi possível atualizar o limite.");
    }

    ocupado.current = false;
    setEnviando(false);
  }

  return (
    <>
      <a className="atalho" href="#conteudo">
        Ir para o conteúdo principal
      </a>

      <header className="topo">
        <h1>Controle de iluminação IoT</h1>
        <p>Controle do LED e monitoramento da luminosidade.</p>
      </header>

      <main id="conteudo" className="conteudo" tabIndex={-1}>
        <section className="card" aria-labelledby="secao-led">
          <h2 id="secao-led">Controle do LED</h2>

          <p role="status" aria-live="polite">
            Estado atual:{" "}
            <strong>
              {estadoLed === null
                ? "Aguardando leitura"
                : estadoLed
                  ? "Ligado"
                  : "Desligado"}
            </strong>
          </p>

          <button
            type="button"
            onClick={alternarLed}
            aria-pressed={estadoLed === true}
            disabled={enviando || estadoLed === null || modoAutomatico === true}
            className="botao-principal"
          >
            Alternar LED
          </button>

          <p>
            {modoAutomatico === true
              ? "Controle manual desativado no modo automático."
              : estadoLed === null
                ? "Aguardando sincronização."
                : estadoLed
                  ? "Pressione para desligar."
                  : "Pressione para ligar."}
          </p>
        </section>

        <section className="card" aria-labelledby="secao-ldr">
          <h2 id="secao-ldr">Luminosidade</h2>

          <p>
            Valor atual:{" "}
            <strong>
              {luminosidade === null
                ? "Aguardando leitura"
                : `${luminosidade}%`}
            </strong>
          </p>

          <p>
            Ambiente:{" "}
            <strong>
              {luminosidade === null
                ? "Não identificado"
                : luminosidade < 30
                  ? "Escuro"
                  : "Claro"}
            </strong>
          </p>
        </section>

        <section className="card" aria-labelledby="secao-auto">
          <h2 id="secao-auto">Modo automático</h2>

          <p>
            Estado:{" "}
            <strong>
              {modoAutomatico === null
                ? "Aguardando leitura"
                : modoAutomatico
                  ? "Ativado"
                  : "Desativado"}
            </strong>
          </p>

          <button
            type="button"
            onClick={alternarAutomatico}
            disabled={enviando || modoAutomatico === null}
            className="botao-principal"
          >
            {modoAutomatico ? "Desativar automático" : "Ativar automático"}
          </button>
        </section>

        <section className="card" aria-labelledby="secao-limite">
          <h2 id="secao-limite">Limite de luminosidade</h2>

          <p>
            Limite atual: <strong>{limiteLuz}%</strong>
          </p>

          <div className="controles-limite">
            <button
              type="button"
              onClick={() => alterarLimite(-5)}
              disabled={enviando || limiteLuz <= 0}
            >
              -
            </button>

            <button
              type="button"
              onClick={() => alterarLimite(5)}
              disabled={enviando || limiteLuz >= 100}
            >
              +
            </button>
          </div>

          <p>Alteração de 5 em 5%.</p>
        </section>

        <p className="mensagem" role="status" aria-live="polite">
          {mensagem}
        </p>
      </main>
    </>
  );
}

export default App;
