import { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Pause, Play, RotateCcw, ScanLine } from 'lucide-react';
import type { Frame } from '../lib/algorithms';
import { getVisualLab, visualLabs, type VisualLabId } from '../lib/visualLabs';
import { isSearchLab, parseLabValues, type LabExperiment } from '../lib/labExperiments';

export default function Visualizer({
  compact = false,
  labId,
  experiment,
  onLabChange,
  onStepChange,
}: {
  compact?: boolean;
  labId: VisualLabId;
  experiment?: LabExperiment;
  onLabChange: (labId: VisualLabId) => void;
  onStepChange?: (snapshot: {
    step: number;
    total: number;
    frame: Frame;
    inputKey: string;
  }) => void;
}) {
  const lab = getVisualLab(labId);
  const [input, setInput] = useState(() => ({
    values: experiment?.values ?? lab.values,
    target: experiment?.target ?? lab.target ?? 19,
  }));
  const [valuesText, setValuesText] = useState(input.values.join(', '));
  const [targetText, setTargetText] = useState(String(input.target));
  const [error, setError] = useState('');
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1000);
  const frames = useMemo(() => lab.buildFrames(input), [lab, input]);
  const inputKey = `${input.values.join(',')}:${isSearchLab(labId) ? input.target : ''}`;
  const currentStep = Math.min(step, frames.length - 1);
  const frame = frames[currentStep];
  const isSorting = ['bubble', 'selection', 'insertion'].includes(labId);
  const configurationKey = JSON.stringify([
    labId,
    experiment?.id,
    experiment?.values,
    experiment?.target,
  ]);
  const minValue = Math.min(...input.values);
  const valueRange = Math.max(1, Math.max(...input.values) - minValue);

  useEffect(() => {
    const values = experiment?.values ?? lab.values;
    const target = experiment?.target ?? lab.target ?? 19;
    setInput({ values, target });
    setValuesText(values.join(', '));
    setTargetText(String(target));
    setStep(0);
    setPlaying(false);
    setError('');
  }, [configurationKey]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(
      () =>
        setStep((s) => {
          if (s >= frames.length - 1) {
            setPlaying(false);
            return s;
          }
          return s + 1;
        }),
      speed,
    );
    return () => clearInterval(timer);
  }, [playing, frames.length, speed]);
  useLayoutEffect(() => {
    onStepChange?.({ step: currentStep, total: frames.length, frame, inputKey });
  }, [frame, frames.length, onStepChange, currentStep, inputKey]);
  function reset() {
    setStep(0);
    setPlaying(false);
  }
  function apply(values: number[], target: number) {
    setInput({ values: [...values], target });
    setValuesText(values.join(', '));
    setTargetText(String(target));
    setError('');
    reset();
  }
  return (
    <div className={`visualizer ${compact ? 'compact' : ''}`}>
      {!compact && (
        <>
          <div className="visual-toolbar">
            <div className="segmented lab-algorithms" aria-label="Algoritmos disponíveis">
              {visualLabs.map((option) => (
                <button
                  type="button"
                  key={option.id}
                  aria-pressed={labId === option.id}
                  className={labId === option.id ? 'selected' : ''}
                  onClick={() => {
                    onLabChange(option.id);
                    reset();
                  }}
                >
                  {option.title}
                </button>
              ))}
            </div>
            <label>
              Velocidade{' '}
              <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))}>
                <option value={1600}>0,5×</option>
                <option value={1000}>1×</option>
                <option value={400}>2×</option>
              </select>
            </label>
          </div>
          <form
            className="lab-input-form"
            onSubmit={(event) => {
              event.preventDefault();
              const values = parseLabValues(valuesText);
              if (!values) {
                setError(
                  'Use de 1 a 16 números inteiros entre -999 e 999, separados por vírgula ou espaço.',
                );
                return;
              }
              if (labId === 'binary' && values.some((v, i) => i > 0 && v < values[i - 1])) {
                setError(
                  'A busca binária exige um vetor em ordem crescente. A entrada não foi alterada.',
                );
                return;
              }
              const target = Number(targetText);
              if (
                isSearchLab(labId) &&
                (!/^-?\d+$/.test(targetText) || !Number.isInteger(target) || Math.abs(target) > 999)
              ) {
                setError('Informe um alvo inteiro entre -999 e 999.');
                return;
              }
              apply(values, target);
            }}
          >
            <label>
              Valores do vetor
              <input
                value={valuesText}
                onChange={(e) => setValuesText(e.target.value)}
                maxLength={120}
                placeholder="Ex.: 8, 3, 5, 1"
              />
            </label>
            {isSearchLab(labId) && (
              <label className="lab-target">
                Valor a encontrar
                <input
                  type="number"
                  min={-999}
                  max={999}
                  value={targetText}
                  onChange={(e) => setTargetText(e.target.value)}
                />
              </label>
            )}
            <button className="button secondary" type="submit">
              Aplicar entrada
            </button>
          </form>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <div className="lab-presets" aria-label="Exemplos de entrada">
            <span>Experimente:</span>
            <button
              type="button"
              className="text-button"
              onClick={() =>
                apply(experiment?.values ?? lab.values, experiment?.target ?? lab.target ?? 19)
              }
            >
              Exemplo padrão
            </button>
            <button
              type="button"
              className="text-button"
              onClick={() =>
                apply(labId === 'binary' ? [-3, 2, 2, 2, 7, 9] : [7, 2, -3, 2, 9, 2], 2)
              }
            >
              Com repetições
            </button>
            {labId !== 'binary' && (
              <button
                type="button"
                className="text-button"
                onClick={() => apply([9, 7, 5, 3, 1], 5)}
              >
                Ordem inversa
              </button>
            )}
            {isSearchLab(labId) && (
              <button
                type="button"
                className="text-button"
                onClick={() => apply(input.values, 999)}
              >
                Alvo ausente
              </button>
            )}
          </div>
        </>
      )}
      <div className="visual-heading">
        <span>
          <ScanLine size={17} />
          {lab.title}
        </span>
        <span className="mono">{lab.complexity}</span>
      </div>
      <div className="array-stage-scroll" tabIndex={0} role="region" aria-label="Estado do vetor">
        <div className="array-stage">
          {frame.values.map((v, i) => (
            <div
              className={`array-item ${frame.active.includes(i) ? 'active' : ''} ${frame.discarded?.includes(i) ? 'discarded' : ''} ${frame.found === i ? 'found' : ''}`}
              key={i}
            >
              <div
                className="array-cell"
                style={isSorting ? { height: `${40 + ((v - minValue) / valueRange) * 95}px` } : {}}
              >
                {v}
              </div>
              <span>{i}</span>
              {frame.active.includes(i) && <small>{labId === 'binary' ? 'meio' : '↑'}</small>}
            </div>
          ))}
        </div>
      </div>
      {!compact && (
        <p className="lab-legend">
          <span>Realce: passo atual</span>
          <span>Verde/roxo: resultado definido</span>
          <span>Esmaecido: descartado</span>
        </p>
      )}
      <p className="frame-message" aria-live="polite">
        {frame.message}
      </p>
      {!compact && (
        <div className="pseudocode">
          {lab.pseudocode.map((line, i) => (
            <div key={`${i}:${line}`} className={frame.line === i ? 'highlight' : ''}>
              <span>{i + 1}</span>
              <code>{line}</code>
            </div>
          ))}
        </div>
      )}
      <div className="playback">
        <button
          type="button"
          className="icon-button"
          aria-label="Reiniciar animação"
          onClick={reset}
        >
          <RotateCcw size={17} />
        </button>
        <button
          type="button"
          className="icon-button"
          aria-label="Passo anterior"
          disabled={currentStep === 0}
          onClick={() => {
            setPlaying(false);
            setStep(currentStep - 1);
          }}
        >
          <ArrowLeft size={17} />
        </button>
        <button
          type="button"
          className="play-button"
          aria-label={playing ? 'Pausar animação' : 'Reproduzir animação'}
          onClick={() => {
            if (currentStep === frames.length - 1) setStep(0);
            setPlaying(!playing);
          }}
        >
          {playing ? <Pause size={17} /> : <Play size={17} fill="currentColor" />}
        </button>
        <button
          type="button"
          className="icon-button"
          aria-label="Próximo passo"
          disabled={currentStep === frames.length - 1}
          onClick={() => {
            setPlaying(false);
            setStep(currentStep + 1);
          }}
        >
          <ArrowRight size={17} />
        </button>
        <span className="muted mono">
          {currentStep + 1} / {frames.length}
        </span>
      </div>
      {!compact && (
        <>
          <label className="lab-timeline">
            Ir para o quadro {currentStep + 1} de {frames.length}
            <input
              aria-label="Ir para o quadro"
              type="range"
              min={1}
              max={frames.length}
              value={currentStep + 1}
              onChange={(e) => {
                setPlaying(false);
                setStep(Number(e.target.value) - 1);
              }}
            />
          </label>
          <p className="helper">
            Visualização didática de um algoritmo predefinido. Não executa o código do editor.
            Alterar a entrada aqui cria uma experiência pessoal; o laboratório publicado continua
            igual.
          </p>
        </>
      )}
    </div>
  );
}
