## O que uma variável significa durante um laço?
Um programa pode passar por várias entradas e ainda estar errado. Para raciocinar sobre repetições, precisamos explicar o que continua verdadeiro a cada passo. Essa afirmação recebe o nome de **invariante**.

Vamos usar a soma de 1 até `n`. Antes de cada iteração de índice `i`, a variável `soma` guarda a soma dos inteiros de 1 até `i - 1`. Esse significado ajuda a escolher a inicialização, a atualização e o ponto de parada. Você precisa conhecer variáveis, condições e o funcionamento básico de `for`.

## Acompanhe o estado que muda
![Na soma de 1 até 4, o acumulador começa em zero e passa por 1, 3, 6 e 10. Cada atualização acrescenta exatamente o próximo termo.](/lessons/lacos.svg)

| Antes de processar `i` | Soma guardada | Após `soma += i` |
| --- | --- | --- |
| 1 | 0 | 1 |
| 2 | 1 | 3 |
| 3 | 3 | 6 |
| 4 | 6 | 10 |

Não confunda o índice da iteração com a quantidade já processada. Antes de somar 3, processamos somente 1 e 2. Depois de somar 3, o acumulador passa a representar outro prefixo da sequência.

## Use três perguntas para justificar o laço
1. **Inicialização:** a afirmação vale antes da primeira iteração? Com `i = 1`, a soma do trecho vazio é 0; portanto, `soma = 0` está correta.
2. **Manutenção:** uma atualização preserva o significado para a próxima iteração? Somar `i` transforma a soma até `i - 1` na soma até `i`.
3. **Término:** quando o laço acaba, a afirmação responde ao problema? Após processar `n`, o acumulador contém a soma de 1 até `n`.

```python
n = int(input())
soma = 0
for i in range(1, n + 1):
    soma += i
print(soma)
```

O limite superior de `range` é exclusivo. `range(1, n)` deixaria o último termo de fora. Para `n = 0`, o laço não executa e a soma vazia permanece zero.

## Transfira o raciocínio para um produto
No fatorial, a variável precisa representar um **produto**, não uma soma. O valor inicial passa a ser 1, o elemento neutro da multiplicação. Antes de processar `i`, `resultado` representa o produto de 1 até `i - 1`.

```python
n = int(input())
resultado = 1
for i in range(2, n + 1):
    resultado *= i
print(resultado)
```

Começar em 2 evita uma multiplicação desnecessária por 1. Quando `n` é 0 ou 1, nenhuma iteração ocorre e a resposta continua 1. Isso trata os dois casos sem uma condição especial.

Para somar somente múltiplos de 3, muda o conjunto de termos processados: `range(3, n + 1, 3)`. O acumulador continua sendo a soma dos termos já visitados. Primeiro explique esse conjunto; depois escreva o laço.

## Construa testes que desafiem sua hipótese
| Problema | Entrada | Resultado | Erro que ajuda a revelar |
| --- | --- | --- | --- |
| Soma de 1 até `n` | 0 | 0 | Inicialização e laço vazio |
| Soma de 1 até `n` | 1 | 1 | Inclusão do último termo |
| Soma dos múltiplos de 3 | 2 | 0 | Intervalo sem termos válidos |
| Soma dos múltiplos de 3 | 3 | 3 | Primeiro termo válido |
| Fatorial | 0 | 1 | Elemento neutro correto |
| Fatorial | 5 | 120 | Acumulação de vários produtos |

Verifique também o maior valor permitido. `20!` cabe em um inteiro com sinal de 64 bits, mas não em um inteiro com sinal de 32 bits. A inicialização correta não impede um estouro de representação.

## Procure estes erros no seu programa
- Reinicializar o acumulador dentro do laço apaga o trabalho das iterações anteriores.
- Começar um produto em 0 faz todos os resultados seguintes serem zero.
- Atualizar o índice no lugar errado em um `while` pode repetir um valor ou impedir o término.
- Um programa que não recebe entradas válidas não precisa inventar regras para elas. Confira primeiro se zero ou números negativos pertencem ao domínio do enunciado.

Um laço que processa `n` valores faz uma quantidade de passos proporcional a `n`: tempo `O(n)`. Com um acumulador e um índice, o espaço adicional é `O(1)` na análise usual com números de tamanho limitado.

## Faça a previsão antes de executar
1. Se `soma` começar em 1, qual será a saída da soma de 1 até 3? Onde o invariante falha?
2. Quais valores são visitados por `range(3, 10 + 1, 3)`?
3. Escreva em uma frase o significado de `resultado` antes de uma iteração do fatorial.

:::resposta Comparar com a explicação
O primeiro programa produzirá **7**, porque acrescentou uma unidade indevida. A inicialização já não representa a soma do trecho vazio.
O segundo laço visita **3, 6 e 9**, cuja soma é **18**. O valor 10 não é múltiplo de 3.
No fatorial, antes de processar `i`, `resultado` guarda o produto de 1 até `i - 1`. A afirmação deve dizer qual trecho já foi processado, e não apenas que a variável “guarda o resultado”.
:::

## Pratique e registre uma correção
Resolva **Soma dos múltiplos de 3** e **Fatorial iterativo**. Antes de enviar, escreva seu invariante e escolha um teste pequeno, um caso de fronteira e um caso grande. Na reflexão, descreva um erro que esses testes detectariam e como você o corrigiria.
