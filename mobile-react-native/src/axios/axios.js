
import axios from "axios";

const api = axios.create({
  baseURL: `https://io.adafruit.com/api/v2/${process.env.EXPO_PUBLIC_ADAFRUIT_USER}/feeds/`,
  timeout: 10000,
  headers: {
    accept: "application/json",
    "Content-Type": "application/json",
    "X-AIO-Key": process.env.EXPO_PUBLIC_ADAFRUIT_KEY,
  },
});

const adafruitApi = {
  // LED
  toggleLED: (stateLED) =>
    api.post("estadoled/data", stateLED),

  getLED: () =>
    api.get("estadoled/data/last"),

  // Luminosidade
  getLuminosidade: () =>
    api.get("luminosidade/data/last"),

  // Modo automático
  getModoAutomatico: () =>
    api.get("modoautomatico/data/last"),

  toggleModoAutomatico: (modo) =>
    api.post("modoautomatico/data", modo),

  // Limite de luminosidade
  getLimiteLuz: () =>
    api.get("limiteluz/data/last"),

  atualizarLimiteLuz: (limite) =>
    api.post("limiteluz/data", limite),
};

export default adafruitApi;
