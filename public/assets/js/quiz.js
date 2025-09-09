document.addEventListener('DOMContentLoaded', () => {
    // Função para lidar com seleção de alternativa
    document.body.addEventListener('click', function (e) {
        // Verifica se o clique foi em um botão de alternativa
        if (e.target.classList.contains('option-btn') && !e.target.classList.contains('revealed')) {
            const button = e.target;
            const questionCard = button.closest('.card');
            const questionId = button.dataset.questionId;

            // Remove seleção de TODAS as alternativas desta questão
            const allOptions = questionCard.querySelectorAll('.option-btn');
            allOptions.forEach((opt) => {
                opt.classList.remove('selected');
                opt.querySelector('.option-icon').innerHTML = '';
            });

            // Seleciona APENAS esta alternativa
            button.classList.add('selected');
            button.querySelector('.option-icon').innerHTML = '<i class="bi bi-check-circle text-primary"></i>';

            // Marca que esta questão tem uma seleção válida
            questionCard.dataset.userSelected = 'true';
        }
    });

    // Função para revelar resposta
    document.body.addEventListener('click', function (e) {
        if (!e.target.classList.contains('reveal-answer-btn')) return;

        const button = e.target;
        const questionId = button.dataset.questionId;
        const questionCard = button.closest(`.card[data-question-id="${questionId}"]`);
        const correctAnswer = questionCard.dataset.correct;

        // Verifica se o usuário selecionou alguma alternativa
        if (questionCard.dataset.userSelected !== 'true') {
            alert('⚠️ Por favor, selecione uma alternativa antes de ver a resposta.');
            return;
        }

        // Encontra a alternativa selecionada
        const selectedButton = questionCard.querySelector('.option-btn.selected');
        const selectedOptionId = selectedButton.dataset.optionId;

        // Revela todas as alternativas
        const allOptionButtons = questionCard.querySelectorAll('.option-btn');
        allOptionButtons.forEach((btn) => {
            btn.classList.add('revealed'); // trava o botão
            const iconSpan = btn.querySelector('.option-icon');
            const optionId = btn.dataset.optionId;

            // SEMPRE marca a correta como verde + ✅
            if (optionId === correctAnswer) {
                btn.classList.add('correct');
                iconSpan.innerHTML = '<i class="bi bi-check"></i>';
            }

            // Se a selecionada for ERRADA, marca como vermelha + ✗
            if (optionId === selectedOptionId && optionId !== correctAnswer) {
                btn.classList.add('incorrect');
                iconSpan.innerHTML = '<i class="bi bi-x"></i>';
            }
        });

        // Mostra feedback
        const feedbackDiv = questionCard.querySelector('.feedback');
        const feedbackAlert = feedbackDiv.querySelector('.feedback-alert');
        const feedbackIcon = feedbackDiv.querySelector('.feedback-icon');
        const feedbackText = feedbackDiv.querySelector('.feedback-text');

        if (selectedOptionId === correctAnswer) {
            feedbackAlert.className = 'alert alert-success d-flex align-items-center';
            feedbackIcon.className = 'bi bi-check-circle-fill';
            feedbackText.textContent = '✅ Acertou!';
        } else {
            feedbackAlert.className = 'alert alert-danger d-flex align-items-center';
            feedbackIcon.className = 'bi bi-x-circle-fill';
            feedbackText.textContent = '❌ Você errou!';
        }

        // ✅ MOSTRA O FEEDBACK — força via style
        feedbackDiv.style.display = 'block';

        // Desativa botão
        button.disabled = true;
        button.classList.replace('btn-info', 'btn-secondary');
        button.innerHTML = '<i class="bi bi-check me-1"></i> Respondido';
    });
});
