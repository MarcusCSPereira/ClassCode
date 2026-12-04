# Guia do desafio A palavra mais longa

Use este guia para cadastrar um desafio como professor, validar a solução e conferir como a questão aparece para um aluno.

Para o teste, selecione uma turma de demonstração ou uma turma de teste à qual você tenha acesso.

## 1. Como chegar ao formulário do professor

1. Abra o ClassCode. No ambiente local, use o endereço exibido pelo comando npm run dev.
2. Clique no perfil no canto superior direito.
3. Na demonstração, selecione Professor em Perspectiva e clique em Acessar demonstração. No modo remoto, entre com sua conta de professor.
4. No menu lateral, clique em Aulas e desafios.
5. Na seção Suas questões, clique em Criar desafio.
6. O formulário Um desafio com propósito será aberto.

## 2. Conteúdo para copiar em cada campo

Selecione a turma, o tópico e a dificuldade no formulário. Nos campos de texto, copie o conteúdo indicado abaixo.

**Título**

```text
A palavra mais longa
```

**Turma**

Selecione sua turma de teste. Na demonstração, você pode usar Algoritmos e programação I.

**Tópico**

Vetores & strings

**Dificuldade**

Básico

**Tempo sugerido (min)**

```text
15
```

**Objetivo de aprendizagem**

```text
Percorrer uma lista de palavras, comparar seus comprimentos e manter a primeira ocorrência do maior comprimento.
```

**Enunciado**

```text
Dada uma lista de palavras, encontre a palavra mais longa. Em caso de empate, escolha a primeira entre as palavras de maior comprimento na ordem da entrada.
```

**Entrada**

```text
A primeira linha contém um inteiro n, a quantidade de palavras. A segunda linha contém n palavras separadas por espaços.
```

**Saída**

```text
Imprima uma única palavra, a primeira entre as de maior comprimento.
```

**Restrições**

```text
1 ≤ n ≤ 1000. Cada palavra tem de 1 a 30 letras minúsculas de a a z.
```

**Exemplo de entrada**

```text
5
sol lua estrela planeta ceu
```

**Exemplo de saída**

```text
estrela
```

**Link do judge (opcional)**

Deixe este campo vazio.

**Dica 1 · Direção · após 3 minutos**

```text
Use len(palavra) para descobrir quantas letras uma palavra tem.
```

**Dica 2 · Estratégia · após 7 minutos**

```text
Comece pela primeira palavra. Percorra as demais e troque a palavra guardada somente quando encontrar uma estritamente mais longa.
```

**Dica 3 · Pseudocódigo · após 12 minutos**

```text
Guarde a primeira palavra. Para cada palavra restante, se seu comprimento for maior que o da palavra guardada, atualize a palavra guardada. Ao final, imprima a palavra guardada.
```

## 3. Casos de teste ocultos

Clique em Adicionar caso oculto quatro vezes e cole cada par de entrada e saída nos campos correspondentes. O exemplo público já conta como caso 1.

### Caso 2 · Uma única palavra

**Entrada**

```text
1
a
```

**Saída esperada**

```text
a
```

### Caso 3 · Empate no maior comprimento

**Entrada**

```text
4
casa mesa livro vento
```

**Saída esperada**

```text
livro
```

### Caso 4 · Todas as palavras com o mesmo comprimento

**Entrada**

```text
4
mar sol rio lua
```

**Saída esperada**

```text
mar
```

### Caso 5 · Palavra mais longa no fim da lista

**Entrada**

```text
4
pilha pilha fila algoritmo
```

**Saída esperada**

```text
algoritmo
```

## 4. Como salvar, validar e publicar

1. Depois de preencher os campos, clique em Salvar rascunho.
2. Confira se a questão aparece como Rascunho em Aulas e desafios, na seção Suas questões.
3. Na linha do desafio, clique em Validar e publicar.
4. Selecione Python 3 em Linguagem da solução, cole o código da seção 6 em Solução de referência e clique em Rodar nos casos de teste.
5. Confira o resultado Aceito e o total `Casos: 5/5`. Para testar a publicação, clique em Publicar para a turma.

Se a execução estiver indisponível, use Publicar sem validar para testar a publicação. Enquanto estiver como rascunho, a questão fica visível apenas para o professor.

## 5. Como o aluno encontra o desafio

1. Clique no perfil no canto superior direito.
2. Na demonstração, selecione Estudante em Perspectiva e clique em Acessar demonstração. No modo remoto, entre com a conta de um aluno matriculado na turma de teste.
3. No menu lateral, clique em Desafios.
4. Procure por A palavra mais longa.
5. Clique no desafio para abrir o enunciado e o editor de código.

Se a questão não aparecer, confira a publicação e a matrícula do aluno na turma escolhida. Se precisar matriculá-lo na demonstração, abra Minhas turmas e use Entrar em uma turma com o código de convite.

## 6. Solução de referência em Python

Use o código abaixo para validar como professor. Para testar como aluno, selecione Python 3 em Linguagem e cole o mesmo código no editor.

```python
n = int(input())
palavras = input().split()
mais_longa = palavras[0]

for i in range(1, n):
    if len(palavras[i]) > len(mais_longa):
        mais_longa = palavras[i]

print(mais_longa)
```

1. Clique em Executar código.
2. Aguarde o sistema avaliar o exemplo e os casos de teste ocultos.
3. Confira o resultado Aceito com 5 de 5 casos.
4. Depois da aprovação, registre a conclusão conforme a opção exibida na tela.

## 7. Como conferir o exemplo

Estrela e planeta têm sete letras. Como estrela aparece primeiro na entrada, é a palavra escolhida.
