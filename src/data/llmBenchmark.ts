export type LlmFamily =
  | "Gemma 4"
  | "Qwen 3"
  | "Phi-4"
  | "Mistral"
  | "Llama 3"
  | "Aya / Granite / Other"
  | "Zero-Shot Encoders";

export interface DatasetMetrics {
  qwk: number;
  acc: number;
  mmae: number;
  rps: number;
  tokPerSec: number;
  vramMiB: number | null;
}

export interface LlmModelResult {
  id: string;
  label: string;
  family: LlmFamily;
  isDeployedWinner: boolean;
  sst: DatasetMetrics;
  semeval: DatasetMetrics;
}

export const LLM_FAMILIES: LlmFamily[] = [
  "Gemma 4",
  "Qwen 3",
  "Phi-4",
  "Mistral",
  "Llama 3",
  "Aya / Granite / Other",
  "Zero-Shot Encoders",
];

// Generated verbatim from ~/code/llm-comparison/results/summarized/*.json (36 models x 2 datasets).
export const LLM_BENCHMARK: LlmModelResult[] = [
  {
    "id": "aya-expanse_32b",
    "label": "aya-expanse 32b",
    "family": "Aya / Granite / Other",
    "isDeployedWinner": false,
    "sst": {
      "qwk": 0.8637,
      "acc": 59.37,
      "mmae": 0.4407,
      "rps": 2.23,
      "tokPerSec": 33.1,
      "vramMiB": 19242.0
    },
    "semeval": {
      "qwk": 0.5724,
      "acc": 50.06,
      "mmae": 0.47,
      "rps": 2.07,
      "tokPerSec": 30.3,
      "vramMiB": 19242.0
    }
  },
  {
    "id": "gemma4_31b",
    "label": "gemma4 31b",
    "family": "Gemma 4",
    "isDeployedWinner": false,
    "sst": {
      "qwk": 0.8622,
      "acc": 60.05,
      "mmae": 0.449,
      "rps": 2.37,
      "tokPerSec": 60.6,
      "vramMiB": 1998.0
    },
    "semeval": {
      "qwk": 0.5793,
      "acc": 50.06,
      "mmae": 0.4523,
      "rps": 2.11,
      "tokPerSec": 60.0,
      "vramMiB": 1998.0
    }
  },
  {
    "id": "phi4_14b",
    "label": "phi4 14b",
    "family": "Phi-4",
    "isDeployedWinner": false,
    "sst": {
      "qwk": 0.8567,
      "acc": 59.59,
      "mmae": 0.4551,
      "rps": 5.29,
      "tokPerSec": 60.0,
      "vramMiB": 8701.0
    },
    "semeval": {
      "qwk": 0.6053,
      "acc": 54.86,
      "mmae": 0.4633,
      "rps": 4.53,
      "tokPerSec": 61.2,
      "vramMiB": 8701.0
    }
  },
  {
    "id": "gemma4_26b",
    "label": "gemma4 26b",
    "family": "Gemma 4",
    "isDeployedWinner": false,
    "sst": {
      "qwk": 0.8558,
      "acc": 59.05,
      "mmae": 0.4747,
      "rps": 4.73,
      "tokPerSec": 160.6,
      "vramMiB": 1022.0
    },
    "semeval": {
      "qwk": 0.5399,
      "acc": 44.86,
      "mmae": 0.5021,
      "rps": 4.62,
      "tokPerSec": 158.3,
      "vramMiB": 1022.0
    }
  },
  {
    "id": "gemma4_12b",
    "label": "gemma4 12b",
    "family": "Gemma 4",
    "isDeployedWinner": true,
    "sst": {
      "qwk": 0.8537,
      "acc": 59.41,
      "mmae": 0.458,
      "rps": 4.76,
      "tokPerSec": 123.7,
      "vramMiB": 1091.0
    },
    "semeval": {
      "qwk": 0.5915,
      "acc": 54.87,
      "mmae": 0.4515,
      "rps": 4.7,
      "tokPerSec": 120.3,
      "vramMiB": 1091.0
    }
  },
  {
    "id": "mistral-small3.2_24b",
    "label": "mistral-small3.2 24b",
    "family": "Mistral",
    "isDeployedWinner": false,
    "sst": {
      "qwk": 0.8484,
      "acc": 55.75,
      "mmae": 0.4708,
      "rps": 3.19,
      "tokPerSec": 45.9,
      "vramMiB": 13918.0
    },
    "semeval": {
      "qwk": 0.5531,
      "acc": 52.84,
      "mmae": 0.4702,
      "rps": 3.62,
      "tokPerSec": 46.6,
      "vramMiB": 13918.0
    }
  },
  {
    "id": "qwen3.8_27b",
    "label": "qwen3.8 27b",
    "family": "Qwen 3",
    "isDeployedWinner": false,
    "sst": {
      "qwk": 0.8474,
      "acc": 59.05,
      "mmae": 0.485,
      "rps": 1.82,
      "tokPerSec": 61.2,
      "vramMiB": 16488.0
    },
    "semeval": {
      "qwk": 0.52,
      "acc": 45.49,
      "mmae": 0.5197,
      "rps": 1.72,
      "tokPerSec": 62.2,
      "vramMiB": 16488.0
    }
  },
  {
    "id": "qwen3.6_35b",
    "label": "qwen3.6 35b",
    "family": "Qwen 3",
    "isDeployedWinner": false,
    "sst": {
      "qwk": 0.844,
      "acc": 57.78,
      "mmae": 0.4863,
      "rps": 2.51,
      "tokPerSec": 78.7,
      "vramMiB": 21579.0
    },
    "semeval": {
      "qwk": 0.5268,
      "acc": 42.69,
      "mmae": 0.5099,
      "rps": 2.43,
      "tokPerSec": 78.4,
      "vramMiB": 21579.0
    }
  },
  {
    "id": "muse-glimmer_30b",
    "label": "muse-glimmer 30b",
    "family": "Aya / Granite / Other",
    "isDeployedWinner": false,
    "sst": {
      "qwk": 0.8397,
      "acc": 53.85,
      "mmae": 0.4891,
      "rps": 1.82,
      "tokPerSec": 29.3,
      "vramMiB": 15727.0
    },
    "semeval": {
      "qwk": 0.5261,
      "acc": 41.96,
      "mmae": 0.499,
      "rps": 1.7,
      "tokPerSec": 28.4,
      "vramMiB": 15727.0
    }
  },
  {
    "id": "aya-expanse_8b",
    "label": "aya-expanse 8b",
    "family": "Aya / Granite / Other",
    "isDeployedWinner": false,
    "sst": {
      "qwk": 0.8329,
      "acc": 54.98,
      "mmae": 0.5142,
      "rps": 4.56,
      "tokPerSec": 76.6,
      "vramMiB": 5057.0
    },
    "semeval": {
      "qwk": 0.5637,
      "acc": 51.77,
      "mmae": 0.4805,
      "rps": 4.49,
      "tokPerSec": 75.9,
      "vramMiB": 5057.0
    }
  },
  {
    "id": "gemma4_e4b",
    "label": "gemma4 e4b",
    "family": "Gemma 4",
    "isDeployedWinner": false,
    "sst": {
      "qwk": 0.8329,
      "acc": 54.98,
      "mmae": 0.5088,
      "rps": 6.35,
      "tokPerSec": 120.1,
      "vramMiB": 3101.0
    },
    "semeval": {
      "qwk": 0.5031,
      "acc": 34.65,
      "mmae": 0.5566,
      "rps": 5.76,
      "tokPerSec": 120.8,
      "vramMiB": 3101.0
    }
  },
  {
    "id": "granite4.2_30b",
    "label": "granite4.2 30b",
    "family": "Aya / Granite / Other",
    "isDeployedWinner": false,
    "sst": {
      "qwk": 0.8298,
      "acc": 56.2,
      "mmae": 0.5028,
      "rps": 2.48,
      "tokPerSec": 36.3,
      "vramMiB": 17158.0
    },
    "semeval": {
      "qwk": 0.4878,
      "acc": 43.85,
      "mmae": 0.5493,
      "rps": 2.43,
      "tokPerSec": 36.3,
      "vramMiB": 17158.0
    }
  },
  {
    "id": "nemotron-3.5-lightning_30b",
    "label": "nemotron-3.5-lightning 30b",
    "family": "Aya / Granite / Other",
    "isDeployedWinner": false,
    "sst": {
      "qwk": 0.8267,
      "acc": 53.89,
      "mmae": 0.5251,
      "rps": 2.53,
      "tokPerSec": 76.5,
      "vramMiB": 24815.0
    },
    "semeval": {
      "qwk": 0.4254,
      "acc": 32.35,
      "mmae": 0.6383,
      "rps": 2.39,
      "tokPerSec": 71.3,
      "vramMiB": 24815.0
    }
  },
  {
    "id": "ministral-3_14b",
    "label": "ministral-3 14b",
    "family": "Mistral",
    "isDeployedWinner": false,
    "sst": {
      "qwk": 0.8168,
      "acc": 50.23,
      "mmae": 0.5514,
      "rps": 4.1,
      "tokPerSec": 67.2,
      "vramMiB": 8010.0
    },
    "semeval": {
      "qwk": 0.4376,
      "acc": 32.44,
      "mmae": 0.6597,
      "rps": 3.87,
      "tokPerSec": 62.1,
      "vramMiB": 8010.0
    }
  },
  {
    "id": "qwen3.5_9b",
    "label": "qwen3.5 9b",
    "family": "Qwen 3",
    "isDeployedWinner": false,
    "sst": {
      "qwk": 0.816,
      "acc": 54.16,
      "mmae": 0.5233,
      "rps": 3.91,
      "tokPerSec": 74.7,
      "vramMiB": 5186.0
    },
    "semeval": {
      "qwk": 0.4406,
      "acc": 35.89,
      "mmae": 0.6219,
      "rps": 4.1,
      "tokPerSec": 73.3,
      "vramMiB": 5186.0
    }
  },
  {
    "id": "glm-4.7-flash",
    "label": "glm-4.7-flash",
    "family": "Aya / Granite / Other",
    "isDeployedWinner": false,
    "sst": {
      "qwk": 0.8126,
      "acc": 55.07,
      "mmae": 0.5655,
      "rps": 6.13,
      "tokPerSec": 119.7,
      "vramMiB": 18088.0
    },
    "semeval": {
      "qwk": 0.4454,
      "acc": 22.63,
      "mmae": 0.6806,
      "rps": 5.81,
      "tokPerSec": 118.6,
      "vramMiB": 18088.0
    }
  },
  {
    "id": "llama3.1_8b",
    "label": "llama3.1 8b",
    "family": "Llama 3",
    "isDeployedWinner": false,
    "sst": {
      "qwk": 0.8043,
      "acc": 51.63,
      "mmae": 0.5629,
      "rps": 7.0,
      "tokPerSec": 119.2,
      "vramMiB": 4648.0
    },
    "semeval": {
      "qwk": 0.4158,
      "acc": 53.01,
      "mmae": 0.6805,
      "rps": 7.14,
      "tokPerSec": 119.2,
      "vramMiB": 4648.0
    }
  },
  {
    "id": "phi4-mini_3.8b",
    "label": "phi4-mini 3.8b",
    "family": "Phi-4",
    "isDeployedWinner": false,
    "sst": {
      "qwk": 0.8004,
      "acc": 51.76,
      "mmae": 0.5673,
      "rps": 7.93,
      "tokPerSec": 179.6,
      "vramMiB": 2570.0
    },
    "semeval": {
      "qwk": 0.3735,
      "acc": 14.05,
      "mmae": 0.7698,
      "rps": 7.8,
      "tokPerSec": 176.4,
      "vramMiB": 2570.0
    }
  },
  {
    "id": "granite4.2_8b",
    "label": "granite4.2 8b",
    "family": "Aya / Granite / Other",
    "isDeployedWinner": false,
    "sst": {
      "qwk": 0.7946,
      "acc": 52.22,
      "mmae": 0.5592,
      "rps": 6.7,
      "tokPerSec": 104.6,
      "vramMiB": 5144.0
    },
    "semeval": {
      "qwk": 0.5986,
      "acc": 57.93,
      "mmae": 0.4763,
      "rps": 6.59,
      "tokPerSec": 104.6,
      "vramMiB": 5144.0
    }
  },
  {
    "id": "qwen3.5_4b",
    "label": "qwen3.5 4b",
    "family": "Qwen 3",
    "isDeployedWinner": false,
    "sst": {
      "qwk": 0.7841,
      "acc": 54.8,
      "mmae": 0.5816,
      "rps": 3.88,
      "tokPerSec": 96.0,
      "vramMiB": 2927.0
    },
    "semeval": {
      "qwk": 0.385,
      "acc": 33.19,
      "mmae": 0.7363,
      "rps": 3.94,
      "tokPerSec": 95.4,
      "vramMiB": 2927.0
    }
  },
  {
    "id": "granite4.2_3b",
    "label": "granite4.2 3b",
    "family": "Aya / Granite / Other",
    "isDeployedWinner": false,
    "sst": {
      "qwk": 0.7822,
      "acc": 53.17,
      "mmae": 0.5821,
      "rps": 9.66,
      "tokPerSec": 179.5,
      "vramMiB": 2148.0
    },
    "semeval": {
      "qwk": 0.3419,
      "acc": 49.95,
      "mmae": 0.8265,
      "rps": 9.0,
      "tokPerSec": 180.5,
      "vramMiB": 2148.0
    }
  },
  {
    "id": "gliclass-large-v1.0",
    "label": "gliclass-large",
    "family": "Zero-Shot Encoders",
    "isDeployedWinner": false,
    "sst": {
      "qwk": 0.7635,
      "acc": 50.45,
      "mmae": 0.6275,
      "rps": 109.61,
      "tokPerSec": 0.0,
      "vramMiB": null
    },
    "semeval": {
      "qwk": 0.596,
      "acc": 58.49,
      "mmae": 0.5433,
      "rps": 83.69,
      "tokPerSec": 0.0,
      "vramMiB": null
    }
  },
  {
    "id": "ministral-3_8b",
    "label": "ministral-3 8b",
    "family": "Mistral",
    "isDeployedWinner": false,
    "sst": {
      "qwk": 0.7574,
      "acc": 44.34,
      "mmae": 0.68,
      "rps": 4.88,
      "tokPerSec": 79.6,
      "vramMiB": 5116.0
    },
    "semeval": {
      "qwk": 0.3811,
      "acc": 26.75,
      "mmae": 0.7157,
      "rps": 4.66,
      "tokPerSec": 78.8,
      "vramMiB": 5116.0
    }
  },
  {
    "id": "gemma4_e2b",
    "label": "gemma4 e2b",
    "family": "Gemma 4",
    "isDeployedWinner": false,
    "sst": {
      "qwk": 0.7537,
      "acc": 43.89,
      "mmae": 0.626,
      "rps": 5.01,
      "tokPerSec": 86.5,
      "vramMiB": 314.0
    },
    "semeval": {
      "qwk": 0.49,
      "acc": 41.34,
      "mmae": 0.5596,
      "rps": 4.86,
      "tokPerSec": 86.1,
      "vramMiB": 314.0
    }
  },
  {
    "id": "llama3.2_3b",
    "label": "llama3.2 3b",
    "family": "Llama 3",
    "isDeployedWinner": false,
    "sst": {
      "qwk": 0.7479,
      "acc": 45.34,
      "mmae": 0.675,
      "rps": 12.06,
      "tokPerSec": 213.1,
      "vramMiB": 2103.0
    },
    "semeval": {
      "qwk": 0.2995,
      "acc": 22.58,
      "mmae": 0.8979,
      "rps": 10.96,
      "tokPerSec": 211.5,
      "vramMiB": 2103.0
    }
  },
  {
    "id": "deberta-v3-large-zeroshot-v2.0",
    "label": "deberta-v3-large",
    "family": "Zero-Shot Encoders",
    "isDeployedWinner": false,
    "sst": {
      "qwk": 0.7456,
      "acc": 47.51,
      "mmae": 0.6675,
      "rps": 33.31,
      "tokPerSec": 0.0,
      "vramMiB": null
    },
    "semeval": {
      "qwk": 0.5659,
      "acc": 58.91,
      "mmae": 0.6257,
      "rps": 24.57,
      "tokPerSec": 0.0,
      "vramMiB": null
    }
  },
  {
    "id": "ModernBERT-large-zeroshot-v2.0",
    "label": "ModernBERT-large",
    "family": "Zero-Shot Encoders",
    "isDeployedWinner": false,
    "sst": {
      "qwk": 0.7411,
      "acc": 47.29,
      "mmae": 0.6589,
      "rps": 23.89,
      "tokPerSec": 0.0,
      "vramMiB": null
    },
    "semeval": {
      "qwk": 0.5169,
      "acc": 61.54,
      "mmae": 0.708,
      "rps": 17.87,
      "tokPerSec": 0.0,
      "vramMiB": null
    }
  },
  {
    "id": "nemotron-3-nano_4b",
    "label": "nemotron-3-nano 4b",
    "family": "Aya / Granite / Other",
    "isDeployedWinner": false,
    "sst": {
      "qwk": 0.72,
      "acc": 39.23,
      "mmae": 0.7749,
      "rps": 5.85,
      "tokPerSec": 184.6,
      "vramMiB": 2642.0
    },
    "semeval": {
      "qwk": 0.3122,
      "acc": 7.96,
      "mmae": 0.9095,
      "rps": 5.72,
      "tokPerSec": 184.2,
      "vramMiB": 2642.0
    }
  },
  {
    "id": "ModernBERT-base-zeroshot-v2.0",
    "label": "ModernBERT-base",
    "family": "Zero-Shot Encoders",
    "isDeployedWinner": false,
    "sst": {
      "qwk": 0.6968,
      "acc": 44.84,
      "mmae": 0.7112,
      "rps": 61.74,
      "tokPerSec": 0.0,
      "vramMiB": null
    },
    "semeval": {
      "qwk": 0.4324,
      "acc": 55.42,
      "mmae": 0.7816,
      "rps": 45.47,
      "tokPerSec": 0.0,
      "vramMiB": null
    }
  },
  {
    "id": "BART",
    "label": "BART",
    "family": "Zero-Shot Encoders",
    "isDeployedWinner": false,
    "sst": {
      "qwk": 0.6901,
      "acc": 45.66,
      "mmae": 0.7436,
      "rps": 11.54,
      "tokPerSec": 0.0,
      "vramMiB": null
    },
    "semeval": {
      "qwk": 0.5168,
      "acc": 41.93,
      "mmae": 0.6719,
      "rps": 11.52,
      "tokPerSec": 0.0,
      "vramMiB": null
    }
  },
  {
    "id": "lfm2.5_8b",
    "label": "lfm2.5 8b",
    "family": "Aya / Granite / Other",
    "isDeployedWinner": false,
    "sst": {
      "qwk": 0.6885,
      "acc": 36.33,
      "mmae": 0.7997,
      "rps": 7.92,
      "tokPerSec": 190.5,
      "vramMiB": 4980.0
    },
    "semeval": {
      "qwk": 0.3325,
      "acc": 27.33,
      "mmae": 0.8804,
      "rps": 7.79,
      "tokPerSec": 189.1,
      "vramMiB": 4980.0
    }
  },
  {
    "id": "bge-m3-zeroshot-v2.0",
    "label": "bge-m3",
    "family": "Zero-Shot Encoders",
    "isDeployedWinner": false,
    "sst": {
      "qwk": 0.6536,
      "acc": 41.18,
      "mmae": 0.7479,
      "rps": 26.25,
      "tokPerSec": 0.0,
      "vramMiB": null
    },
    "semeval": {
      "qwk": 0.5484,
      "acc": 55.79,
      "mmae": 0.6548,
      "rps": 19.03,
      "tokPerSec": 0.0,
      "vramMiB": null
    }
  },
  {
    "id": "ministral-3_3b",
    "label": "ministral-3 3b",
    "family": "Mistral",
    "isDeployedWinner": false,
    "sst": {
      "qwk": 0.6426,
      "acc": 32.04,
      "mmae": 0.8675,
      "rps": 6.3,
      "tokPerSec": 124.0,
      "vramMiB": 2391.0
    },
    "semeval": {
      "qwk": 0.3714,
      "acc": 37.58,
      "mmae": 0.7271,
      "rps": 5.98,
      "tokPerSec": 114.4,
      "vramMiB": 2391.0
    }
  },
  {
    "id": "RoBERTa",
    "label": "RoBERTa",
    "family": "Zero-Shot Encoders",
    "isDeployedWinner": false,
    "sst": {
      "qwk": 0.6268,
      "acc": 42.85,
      "mmae": 0.7981,
      "rps": 13.4,
      "tokPerSec": 0.0,
      "vramMiB": null
    },
    "semeval": {
      "qwk": 0.5006,
      "acc": 49.41,
      "mmae": 0.71,
      "rps": 8.93,
      "tokPerSec": 0.0,
      "vramMiB": null
    }
  },
  {
    "id": "gliclass-base-v1.0",
    "label": "gliclass-base",
    "family": "Zero-Shot Encoders",
    "isDeployedWinner": false,
    "sst": {
      "qwk": 0.596,
      "acc": 36.88,
      "mmae": 0.8197,
      "rps": 296.7,
      "tokPerSec": 0.0,
      "vramMiB": null
    },
    "semeval": {
      "qwk": 0.5018,
      "acc": 44.45,
      "mmae": 0.6693,
      "rps": 247.51,
      "tokPerSec": 0.0,
      "vramMiB": null
    }
  },
  {
    "id": "qwen3.5_2b",
    "label": "qwen3.5 2b",
    "family": "Qwen 3",
    "isDeployedWinner": false,
    "sst": {
      "qwk": 0.5946,
      "acc": 31.72,
      "mmae": 0.9419,
      "rps": 5.55,
      "tokPerSec": 109.7,
      "vramMiB": 2229.0
    },
    "semeval": {
      "qwk": 0.261,
      "acc": 18.2,
      "mmae": 0.9957,
      "rps": 5.37,
      "tokPerSec": 108.4,
      "vramMiB": 2229.0
    }
  }
];
