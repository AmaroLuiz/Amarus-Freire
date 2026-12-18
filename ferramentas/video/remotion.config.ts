import { Config } from '@remotion/cli/config';

// Sem áudio e com cor fiel ao site gravado (sem filtros).
Config.setVideoImageFormat('png');
Config.setOverwriteOutput(true);
Config.setConcurrency(2);
