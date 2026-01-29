class SistemaProductividadExtrema {
    constructor() {
        this.currentSection = 'reinicio';
        this.progress = this.loadUnifiedProgress();
        this.reinicioData = new Reinicio30DiasData();
        this.roadmapData = new RoadmapFantasmaData();
        this.escapeData = new EscapeDigitalData();
        this.init();
    }

    loadUnifiedProgress() {
        const saved = localStorage.getItem('sistema_productividad_unificado');
        if (saved) {
            return JSON.parse(saved);
        }
        
        return {
            reinicio: {
                currentDay: 1,
                daysCompleted: 0,
                streak: 0,
                completedDays: {},
                lastCompletedDate: null,
                startDate: new Date().toISOString()
            },
            roadmap: {
                currentDay: 1,
                daysCompleted: 0,
                streak: 0,
                completedDays: {},
                lastCompletedDate: null,
                startDate: new Date().toISOString(),
                repeatedDays: {}
            },
            escape: {
                currentDay: 1,
                daysCompleted: 0,
                streak: 0,
                completedDays: {},
                failedDays: {},
                lastCompletedDate: null,
                startDate: new Date().toISOString(),
                perfectDays: 0
            },
            overall: {
                totalDaysCompleted: 0,
                currentStreak: 0,
                lastActiveDate: null
            }
        };
    }

    saveProgress() {
        localStorage.setItem('sistema_productividad_unificado', JSON.stringify(this.progress));
        this.updateOverallStats();
    }

    init() {
        this.setupNavigation();
        this.renderCurrentSection();
        this.attachEventListeners();
        this.updateOverallStats();
        this.checkDayReset();
    }

    setupNavigation() {
        const navButtons = document.querySelectorAll('.nav-button');
        navButtons.forEach(button => {
            button.addEventListener('click', () => {
                const section = button.dataset.section;
                this.switchSection(section);
            });
        });
    }

    switchSection(section) {
        // Actualizar botones de navegación
        document.querySelectorAll('.nav-button').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-section="${section}"]`).classList.add('active');

        // Actualizar secciones
        document.querySelectorAll('.section').forEach(sec => {
            sec.classList.remove('active');
        });
        document.getElementById(section).classList.add('active');

        this.currentSection = section;
        this.renderCurrentSection();
    }

    renderCurrentSection() {
        switch(this.currentSection) {
            case 'reinicio':
                this.renderReinicio();
                break;
            case 'roadmap':
                this.renderRoadmap();
                break;
            case 'escape':
                this.renderEscape();
                break;
        }
    }

    renderReinicio() {
        const dayData = this.reinicioData.getDay(this.progress.reinicio.currentDay);
        
        // Actualizar indicador del día
        document.getElementById('reinicioDayIndicator').textContent = dayData.title;
        
        // Renderizar timeline
        const timelineEl = document.getElementById('reinicioTimeline');
        timelineEl.innerHTML = '';
        dayData.timeline.forEach((item, index) => {
            const li = document.createElement('li');
            li.className = 'timeline-item';
            li.innerHTML = `
                <span class="time">${item.time}</span>
                <span class="task">${item.task}</span>
                <input type="checkbox" class="timeline-checkbox" data-index="${index}">
            `;
            timelineEl.appendChild(li);
        });
        
        // Detalles del ejercicio
        const exerciseDetailsEl = document.getElementById('reinicioExerciseDetails');
        exerciseDetailsEl.innerHTML = `
            <div style="font-weight: bold; color: #4caf50; margin-bottom: 8px;">
                EJERCICIO DEL DÍA - ${dayData.exercise.duration}
            </div>
            ${dayData.exercise.exercises.map(ex => `<div>• ${ex}</div>`).join('')}
        `;
        exerciseDetailsEl.classList.remove('hidden');
        
        // Bloque de formación
        const formationEl = document.getElementById('reinicioFormationBlock');
        if (dayData.formation) {
            formationEl.innerHTML = `
                <div class="formation-block">
                    <div class="formation-title">${dayData.formation.title}</div>
                    <div><strong>Aprender:</strong> ${dayData.formation.learning}</div>
                    <div><strong>Aplicar:</strong> ${dayData.formation.application}</div>
                </div>
            `;
        } else {
            formationEl.innerHTML = `
                <div class="formation-block">
                    <div class="formation-title">Producción</div>
                    <div>Enfócate en crear y entregar valor con tus sistemas automatizados.</div>
                </div>
            `;
        }
        
        // Tarea del hogar
        document.getElementById('reinicioHomeTask').innerHTML = `
            <strong>TAREA DE HOY:</strong><br>
            ${dayData.homeTask}
        `;
        
        // Cargar estado guardado
        this.loadReinicioState();
        
        // Actualizar progreso
        this.updateReinicioProgress();
    }

    renderRoadmap() {
        const dayData = this.roadmapData.getDay(this.progress.roadmap.currentDay);
        const isLocked = !this.canUnlockRoadmapDay();
        
        // Actualizar indicador del día
        const dayIndicator = document.getElementById('roadmapDayIndicator');
        dayIndicator.innerHTML = `
            DÍA ${this.progress.roadmap.currentDay} - ${dayData.blockName}
            <div class="block-indicator">BLOQUE ${dayData.block}/4</div>
        `;
        
        if (isLocked) {
            dayIndicator.classList.add('locked');
            document.getElementById('roadmapDayContent').classList.add('hidden');
            document.getElementById('roadmapDayLocked').classList.remove('hidden');
            this.renderRoadmapLockedState();
        } else {
            dayIndicator.classList.remove('locked');
            document.getElementById('roadmapDayContent').classList.remove('hidden');
            document.getElementById('roadmapDayLocked').classList.add('hidden');
            this.renderRoadmapDayContent(dayData);
        }
        
        // Actualizar progreso
        this.updateRoadmapProgress();
    }

    renderRoadmapDayContent(dayData) {
        const dayContent = document.getElementById('roadmapDayContent');
        
        // Verificar si es un día repetido
        const repeatCount = this.progress.roadmap.repeatedDays[this.progress.roadmap.currentDay] || 0;
        
        dayContent.innerHTML = `
            <div class="section-title roadmap">DÍA ${dayData.day}: ${dayData.title}</div>
            
            ${repeatCount > 0 ? `
                <div class="reminder-banner">
                    ⚠️ DÍA REPETIDO ${repeatCount} VEZ(ES) - COMPLETA LAS TAREAS CRÍTICAS PARA AVANZAR
                </div>
            ` : ''}
            
            <div class="objective">
                <div class="objective-title">OBJETIVO DEL DÍA</div>
                <div>${dayData.objective}</div>
            </div>
            
            <div class="section-title roadmap">TAREAS DEL DÍA</div>
            <div id="roadmapTasksList"></div>
            
            <div class="expected-result">
                <div class="result-title">RESULTADO ESPERADO</div>
                <div>${dayData.expectedResult}</div>
            </div>
            
            <div class="tools-section">
                <div class="tools-title">HERRAMIENTAS SUGERIDAS</div>
                ${dayData.tools.map(tool => `<div class="tool-item">• ${tool}</div>`).join('')}
            </div>
        `;
        
        // Renderizar tareas
        this.renderRoadmapTasks(dayData);
        
        // Cargar estado guardado
        this.loadRoadmapState();
    }

    renderRoadmapTasks(dayData) {
        const tasksList = document.getElementById('roadmapTasksList');
        if (!tasksList) return;
        
        tasksList.innerHTML = '';
        
        dayData.tasks.forEach((task, index) => {
            const taskDiv = document.createElement('div');
            taskDiv.className = `task-item ${task.critical ? 'critical' : ''}`;
            taskDiv.innerHTML = `
                <input type="checkbox" class="task-checkbox" data-index="${index}" ${task.critical ? 'required' : ''}>
                <div class="task-content">
                    <div class="task-text">${task.text}</div>
                    ${task.critical ? '<small style="color: #ff5722;">TAREA CRÍTICA</small>' : ''}
                </div>
            `;
            tasksList.appendChild(taskDiv);
        });
    }

    renderEscape() {
        const dayData = this.escapeData.getDay(this.progress.escape.currentDay);
        const isLocked = !this.canUnlockEscapeDay();
        
        // Actualizar indicador del día
        const dayIndicator = document.getElementById('escapeDayIndicator');
        dayIndicator.innerHTML = `
            DÍA ${this.progress.escape.currentDay} - ${dayData.phaseName}
            <div class="phase-indicator">FASE ${dayData.phase}/3</div>
        `;
        
        if (isLocked) {
            dayIndicator.classList.add('locked');
            document.getElementById('escapeActionsList').classList.add('hidden');
            document.getElementById('escapeDayLocked').classList.remove('hidden');
            document.getElementById('escapeCompletionMessage').classList.add('hidden');
            this.renderEscapeLockedState();
        } else {
            dayIndicator.classList.remove('locked');
            document.getElementById('escapeActionsList').classList.remove('hidden');
            document.getElementById('escapeDayLocked').classList.add('hidden');
            this.renderEscapeDayContent(dayData);
        }
        
        // Renderizar progreso semanal
        this.renderEscapeWeekProgress();
        
        // Actualizar progreso
        this.updateEscapeProgress();
    }

    renderEscapeDayContent(dayData) {
        const actionsList = document.getElementById('escapeActionsList');
        actionsList.innerHTML = '';
        
        dayData.actions.forEach((action, index) => {
            const actionDiv = document.createElement('div');
            actionDiv.className = 'task-item';
            actionDiv.innerHTML = `
                <input type="checkbox" class="action-checkbox" data-index="${index}" required>
                <div class="task-content">
                    <div class="task-text">
                        ${action.text}
                        <span class="time-indicator">${action.time}</span>
                        ${action.critical ? '<span class="urgent-badge">CRÍTICO</span>' : ''}
                    </div>
                </div>
            `;
            actionsList.appendChild(actionDiv);
        });
        
        // Cargar estado guardado
        this.loadEscapeState();
    }

    attachEventListeners() {
        // Event listeners para Reinicio
        document.addEventListener('change', (e) => {
            if (e.target.classList.contains('timeline-checkbox')) {
                this.handleReinicioTimelineChange(e);
            } else if (e.target.classList.contains('task-checkbox') && this.currentSection === 'roadmap') {
                this.handleRoadmapTaskChange(e);
            } else if (e.target.classList.contains('action-checkbox') && this.currentSection === 'escape') {
                this.handleEscapeActionChange(e);
            } else if (e.target.id && e.target.id.includes('reinicio')) {
                this.handleReinicioRoutineChange(e);
            }
        });
    }

    handleReinicioTimelineChange(e) {
        const index = parseInt(e.target.dataset.index);
        const timelineItem = e.target.closest('.timeline-item');
        
        if (e.target.checked) {
            timelineItem.classList.add('completed');
        } else {
            timelineItem.classList.remove('completed');
        }
        
        this.saveReinicioState();
        this.checkReinicioDayCompletion();
    }

    handleRoadmapTaskChange(e) {
        const taskItem = e.target.closest('.task-item');
        
        if (e.target.checked) {
            taskItem.classList.add('completed');
        } else {
            taskItem.classList.remove('completed');
        }
        
        this.saveRoadmapState();
        this.checkRoadmapDayCompletion();
    }

    handleEscapeActionChange(e) {
        const actionItem = e.target.closest('.task-item');
        
        if (e.target.checked) {
            actionItem.classList.add('completed');
        } else {
            actionItem.classList.remove('completed');
        }
        
        this.saveEscapeState();
        this.checkEscapeDayCompletion();
    }

    handleReinicioRoutineChange(e) {
        this.saveReinicioState();
        this.checkReinicioDayCompletion();
    }

    // Métodos de guardado y carga
    saveReinicioState() {
        const timelineCheckboxes = document.querySelectorAll('.timeline-checkbox');
        const timelineState = Array.from(timelineCheckboxes).map(cb => cb.checked);
        
        const dayState = {
            timeline: timelineState,
            exercise: document.getElementById('reinicioExerciseCheck').checked,
            meals: document.getElementById('reinicioMealsCheck').checked,
            focus: document.getElementById('reinicioFocusCheck').checked,
            sleep: document.getElementById('reinicioSleepCheck').checked,
            failed: false
        };
        
        this.progress.reinicio.completedDays[this.progress.reinicio.currentDay] = dayState;
        this.saveProgress();
    }

    loadReinicioState() {
        const dayState = this.progress.reinicio.completedDays[this.progress.reinicio.currentDay];
        if (dayState) {
            // Restaurar checkboxes del timeline
            const timelineCheckboxes = document.querySelectorAll('.timeline-checkbox');
            timelineCheckboxes.forEach((checkbox, index) => {
                checkbox.checked = dayState.timeline && dayState.timeline[index];
                if (checkbox.checked) {
                    checkbox.closest('.timeline-item').classList.add('completed');
                }
            });
            
            // Restaurar rutina mínima
            document.getElementById('reinicioExerciseCheck').checked = dayState.exercise || false;
            document.getElementById('reinicioMealsCheck').checked = dayState.meals || false;
            document.getElementById('reinicioFocusCheck').checked = dayState.focus || false;
            document.getElementById('reinicioSleepCheck').checked = dayState.sleep || false;
        }
    }

    saveRoadmapState() {
        const checkboxes = document.querySelectorAll('.task-checkbox');
        const taskStates = Array.from(checkboxes).map(cb => cb.checked);
        
        const dayState = {
            taskStates: taskStates,
            completed: false,
            timestamp: new Date().toISOString()
        };
        
        this.progress.roadmap.completedDays[this.progress.roadmap.currentDay] = dayState;
        this.saveProgress();
    }

    loadRoadmapState() {
        const dayState = this.progress.roadmap.completedDays[this.progress.roadmap.currentDay];
        if (dayState && dayState.taskStates) {
            const checkboxes = document.querySelectorAll('.task-checkbox');
            checkboxes.forEach((checkbox, index) => {
                checkbox.checked = dayState.taskStates[index] || false;
                if (checkbox.checked) {
                    checkbox.closest('.task-item').classList.add('completed');
                }
            });
        }
    }

    saveEscapeState() {
        const checkboxes = document.querySelectorAll('.action-checkbox');
        const actionStates = Array.from(checkboxes).map(cb => cb.checked);
        
        const dayState = {
            actionStates: actionStates,
            completed: false,
            completed100: false,
            timestamp: new Date().toISOString()
        };
        
        this.progress.escape.completedDays[this.progress.escape.currentDay] = dayState;
        this.saveProgress();
    }

    loadEscapeState() {
        const dayState = this.progress.escape.completedDays[this.progress.escape.currentDay];
        if (dayState && dayState.actionStates) {
            const checkboxes = document.querySelectorAll('.action-checkbox');
            checkboxes.forEach((checkbox, index) => {
                checkbox.checked = dayState.actionStates[index] || false;
                if (checkbox.checked) {
                    checkbox.closest('.task-item').classList.add('completed');
                }
            });
            
            // Verificar si el día está completado 100%
            if (this.isEscapeDayCompleted100(this.progress.escape.currentDay)) {
                document.getElementById('escapeCompletionMessage').classList.remove('hidden');
            }
        }
    }

    // Métodos de verificación de completado
    checkReinicioDayCompletion() {
        const dayState = this.progress.reinicio.completedDays[this.progress.reinicio.currentDay];
        if (!dayState) return;
        
        // Verificar rutina mínima
        const minimalRoutine = dayState.exercise && dayState.meals && dayState.focus && dayState.sleep;
        
        // Verificar timeline (al menos 80% completado)
        const timelineCompleted = dayState.timeline.filter(t => t).length >= dayState.timeline.length * 0.8;
        
        if (minimalRoutine && timelineCompleted && !dayState.completed) {
            dayState.completed = true;
            this.progress.reinicio.daysCompleted++;
            this.progress.reinicio.streak++;
            this.saveProgress();
            this.updateReinicioProgress();
            this.showSuccessMessage('Reinicio', this.progress.reinicio.currentDay);
        }
    }

    checkRoadmapDayCompletion() {
        const dayData = this.roadmapData.getDay(this.progress.roadmap.currentDay);
        const dayState = this.progress.roadmap.completedDays[this.progress.roadmap.currentDay];
        
        if (!dayState) return;
        
        // Verificar tareas críticas
        const criticalTasks = dayData.tasks.filter(task => task.critical);
        const criticalTasksCompleted = criticalTasks.every((task, index) => {
            const taskIndex = dayData.tasks.indexOf(task);
            return dayState.taskStates[taskIndex];
        });
        
        if (criticalTasksCompleted && !dayState.completed) {
            dayState.completed = true;
            this.progress.roadmap.daysCompleted++;
            this.progress.roadmap.streak++;
            this.saveProgress();
            this.updateRoadmapProgress();
            this.showSuccessMessage('Roadmap', this.progress.roadmap.currentDay);
        }
    }

    checkEscapeDayCompletion() {
        const dayData = this.escapeData.getDay(this.progress.escape.currentDay);
        const dayState = this.progress.escape.completedDays[this.progress.escape.currentDay];
        
        if (!dayState) return;
        
        // Verificar 100% de acciones completadas
        const allActionsCompleted = dayData.actions.every((action, index) => dayState.actionStates[index]);
        
        if (allActionsCompleted && !dayState.completed100) {
            dayState.completed100 = true;
            dayState.completed = true;
            this.progress.escape.daysCompleted++;
            this.progress.escape.streak++;
            this.progress.escape.perfectDays++;
            this.saveProgress();
            this.updateEscapeProgress();
            this.showSuccessMessage('Escape', this.progress.escape.currentDay);
            document.getElementById('escapeCompletionMessage').classList.remove('hidden');
        }
    }

    // Métodos de verificación de desbloqueo
    canUnlockRoadmapDay() {
        if (this.progress.roadmap.currentDay === 1) return true;
        return this.isRoadmapDayCompleted(this.progress.roadmap.currentDay - 1);
    }

    canUnlockEscapeDay() {
        if (this.progress.escape.currentDay === 1) return true;
        return this.isEscapeDayCompleted100(this.progress.escape.currentDay - 1);
    }

    isRoadmapDayCompleted(dayNumber) {
        const dayState = this.progress.roadmap.completedDays[dayNumber];
        if (!dayState) return false;
        
        const dayData = this.roadmapData.getDay(dayNumber);
        const criticalTasks = dayData.tasks.filter(task => task.critical);
        return criticalTasks.every((task, index) => {
            const taskIndex = dayData.tasks.indexOf(task);
            return dayState.taskStates[taskIndex];
        });
    }

    isEscapeDayCompleted100(dayNumber) {
        const dayState = this.progress.escape.completedDays[dayNumber];
        if (!dayState) return false;
        
        const dayData = this.escapeData.getDay(dayNumber);
        return dayData.actions.every((action, index) => dayState.actionStates[index]);
    }

    // Métodos de actualización de progreso
    updateReinicioProgress() {
        const progressPercent = Math.round((this.progress.reinicio.daysCompleted / 30) * 100);
        const progressFill = document.getElementById('reinicioProgressFill');
        progressFill.style.width = progressPercent + '%';
        progressFill.textContent = progressPercent + '%';
    }

    updateRoadmapProgress() {
        const progressPercent = Math.round((this.progress.roadmap.daysCompleted / 30) * 100);
        const progressFill = document.getElementById('roadmapProgressFill');
        progressFill.style.width = progressPercent + '%';
        progressFill.textContent = progressPercent + '%';
    }

    updateEscapeProgress() {
        const progressPercent = Math.round((this.progress.escape.daysCompleted / 30) * 100);
        const progressFill = document.getElementById('escapeProgressFill');
        progressFill.style.width = progressPercent + '%';
        progressFill.textContent = progressPercent + '%';
    }

    updateOverallStats() {
        const totalDays = this.progress.reinicio.daysCompleted + 
                          this.progress.roadmap.daysCompleted + 
                          this.progress.escape.daysCompleted;
        
        const maxStreak = Math.max(
            this.progress.reinicio.streak,
            this.progress.roadmap.streak,
            this.progress.escape.streak
        );
        
        const overallProgress = Math.round((totalDays / 90) * 100);
        
        document.getElementById('totalDaysCompleted').textContent = totalDays;
        document.getElementById('currentStreak').textContent = maxStreak;
        document.getElementById('overallProgress').textContent = overallProgress + '%';
    }

    // Métodos de renderizado de estados bloqueados
    renderRoadmapLockedState() {
        const unlockRequirement = document.getElementById('roadmapUnlockRequirement');
        const previousDay = this.progress.roadmap.currentDay - 1;
        const previousDayData = this.roadmapData.getDay(previousDay);
        
        unlockRequirement.innerHTML = `
            Completa las tareas críticas del DÍA ${previousDay} para desbloquear:<br>
            <strong>${previousDayData.title}</strong><br>
            <small>Objetivo: ${previousDayData.objective}</small>
        `;
    }

    renderEscapeLockedState() {
        const unlockRequirement = document.getElementById('escapeUnlockRequirement');
        unlockRequirement.innerHTML = `
            Debes completar el 100% de las acciones del DÍA ${this.progress.escape.currentDay - 1} para continuar<br>
            <small>REGLA OBLIGATORIA: 100% de cumplimiento o no avanzas</small>
        `;
    }

    renderEscapeWeekProgress() {
        const weekProgress = document.getElementById('escapeWeekProgress');
        weekProgress.innerHTML = '';
        
        const startDay = Math.max(1, this.progress.escape.currentDay - 6);
        const endDay = Math.min(30, this.progress.escape.currentDay);
        
        for (let day = startDay; day <= endDay; day++) {
            const dayDiv = document.createElement('div');
            dayDiv.className = 'week-day';
            
            if (this.isEscapeDayCompleted100(day)) {
                dayDiv.classList.add('completed');
                dayDiv.textContent = `✓ D${day}`;
            } else if (this.progress.escape.failedDays[day]) {
                dayDiv.classList.add('failed');
                dayDiv.textContent = `✗ D${day}`;
            } else if (day === this.progress.escape.currentDay) {
                dayDiv.classList.add('current');
                dayDiv.textContent = `D${day}`;
            } else {
                dayDiv.textContent = `D${day}`;
            }
            
            weekProgress.appendChild(dayDiv);
        }
        
        while (weekProgress.children.length < 7) {
            const emptyDiv = document.createElement('div');
            emptyDiv.className = 'week-day';
            emptyDiv.textContent = '-';
            weekProgress.appendChild(emptyDiv);
        }
    }

    // Método de reseteo diario
    checkDayReset() {
        const today = new Date().toDateString();
        
        // Verificar cada sección
        ['reinicio', 'roadmap', 'escape'].forEach(section => {
            const lastDate = this.progress[section].lastCompletedDate ? 
                new Date(this.progress[section].lastCompletedDate).toDateString() : null;
            
            if (lastDate !== today) {
                // Lógica específica para cada sección
                if (section === 'reinicio') {
                    this.checkReinicioDayReset();
                } else if (section === 'roadmap') {
                    this.checkRoadmapDayReset();
                } else if (section === 'escape') {
                    this.checkEscapeDayReset();
                }
                
                this.progress[section].lastCompletedDate = new Date().toISOString();
            }
        });
        
        this.saveProgress();
    }

    checkReinicioDayReset() {
        // Lógica de reseteo para reinicio
        const yesterdayCompleted = this.isReinicioDayCompleted(this.progress.reinicio.currentDay);
        if (yesterdayCompleted && this.progress.reinicio.currentDay < 30) {
            this.progress.reinicio.currentDay++;
        }
    }

    checkRoadmapDayReset() {
        // Lógica de reseteo para roadmap
        const yesterdayCompleted = this.isRoadmapDayCompleted(this.progress.roadmap.currentDay);
        if (yesterdayCompleted && this.progress.roadmap.currentDay < 30) {
            this.progress.roadmap.currentDay++;
        } else if (!yesterdayCompleted && this.progress.roadmap.currentDay > 1) {
            this.progress.roadmap.repeatedDays[this.progress.roadmap.currentDay] = 
                (this.progress.roadmap.repeatedDays[this.progress.roadmap.currentDay] || 0) + 1;
        }
    }

    checkEscapeDayReset() {
        // Lógica de reseteo para escape
        const yesterdayCompleted = this.isEscapeDayCompleted100(this.progress.escape.currentDay);
        if (yesterdayCompleted && this.progress.escape.currentDay < 30) {
            this.progress.escape.currentDay++;
        } else if (!yesterdayCompleted && this.progress.escape.currentDay > 0) {
            this.progress.escape.failedDays[this.progress.escape.currentDay] = true;
        }
    }

    isReinicioDayCompleted(dayNumber) {
        const dayState = this.progress.reinicio.completedDays[dayNumber];
        if (!dayState) return false;
        
        const minimalRoutine = dayState.exercise && dayState.meals && dayState.focus && dayState.sleep;
        const timelineCompleted = dayState.timeline.filter(t => t).length >= (dayState.timeline ? dayState.timeline.length * 0.8 : 0);
        
        return minimalRoutine && timelineCompleted;
    }

    showSuccessMessage(section, day) {
        const message = document.createElement('div');
        message.className = 'success-message';
        message.textContent = `✅ ${section.toUpperCase()} - DÍA ${day} COMPLETADO`;
        document.body.appendChild(message);
        
        setTimeout(() => {
            document.body.removeChild(message);
        }, 3000);
    }
}

// Clases de datos para cada sección
class Reinicio30DiasData {
    getDay(day) {
        // Datos simplificados para el ejemplo
        const exercises = {
            week1: { duration: "15 min", exercises: ["3x15 sentadillas", "3x10 flexiones", "3x30s plancha"] },
            week2: { duration: "20 min", exercises: ["3x15 sentadillas", "3x10 flexiones", "3x30s plancha", "3x30s jumping jacks"] },
            week3: { duration: "25 min", exercises: ["3x15 sentadillas", "3x10 flexiones", "3x30s plancha", "3x30s jumping jacks", "3x5 burpees"] },
            week4: { duration: "30 min", exercises: ["Circuito completo fuerza + cardio"] }
        };

        let exercise;
        if (day <= 7) exercise = exercises.week1;
        else if (day <= 14) exercise = exercises.week2;
        else if (day <= 21) exercise = exercises.week3;
        else exercise = exercises.week4;

        const formationTopics = [
            { title: "Introducción a ChatGPT", learning: "Comandos básicos", application: "Escribir 5 prompts" },
            { title: "IA para organización", learning: "Planificación con IA", application: "Crear sistema semanal" },
            { title: "Herramientas IA gratuitas", learning: "Explorar herramientas", application: "Probar 3 herramientas" }
        ];

        const homeTasks = [
            "Cocina: limpieza profunda y organización",
            "Baño: desinfección completa",
            "Salón: aspirado y orden",
            "Dormitorio: cambio de sábanas",
            "Ropa: lavar y organizar",
            "Papeles: organizar documentos",
            "Cocina: nevera y alacena",
            "Baño: productos y medicamentos",
            "Salón: electrodomésticos",
            "Dormitorio: armarios",
            "Ropa: reparar o donar",
            "Papeles: digitalizar documentos",
            "Cocina: ollas y sartenes",
            "Baño: toallas y productos",
            "Salón: decoración",
            "Dormitorio: colchón",
            "Ropa: inventario",
            "Papeles: eliminar documentos",
            "Cocina: especias",
            "Baño: tuberías",
            "Salón: ventanas",
            "Dormitorio: espacio",
            "Ropa: temporada",
            "Papeles: backup",
            "Cocina: electrodomésticos",
            "Baño: grifería",
            "Salón: muebles",
            "Dormitorio: optimización",
            "Ropa: sistema",
            "Papeles: archivo digital",
            "Repaso general"
        ];

        return {
            day: day,
            title: `DÍA ${day} - NO PIENSES. EJECUTA.`,
            exercise: exercise,
            formation: formationTopics[(day - 1) % formationTopics.length],
            homeTask: homeTasks[day - 1],
            timeline: [
                { time: "06:30", task: "Perros" },
                { time: "07:00", task: "Bloque Formación Mañana" },
                { time: "08:30", task: "Desayuno" },
                { time: "09:30", task: "Dormir" },
                { time: "15:35", task: "Perros" },
                { time: "16:30", task: "Ejercicio" },
                { time: "17:00", task: "Bloque Ejecución Tarde" },
                { time: "18:00", task: "Tarea del Hogar" },
                { time: "20:00", task: "Cena" },
                { time: "20:45", task: "Perros" },
                { time: "22:00", task: "Trabajo (con microbloques)" }
            ]
        };
    }
}

class RoadmapFantasmaData {
    getDay(day) {
        // Datos simplificados para el ejemplo
        const blocks = {
            1: { name: "FUNDACIÓN FANTASMA", days: 7 },
            2: { name: "SISTEMA DE CAPTACIÓN", days: 7 },
            3: { name: "CONVERSIÓN AUTOMÁTICA", days: 7 },
            4: { name: "CONSOLIDACIÓN", days: 9 }
        };

        let block = 1;
        let blockDay = day;
        for (let b = 1; b <= 4; b++) {
            if (day <= blocks[b].days) {
                block = b;
                break;
            }
            day -= blocks[b].days;
        }

        const tasks = [
            { text: "Elegir tipo de sistema automatizado B2B", critical: true },
            { text: "Definir problema principal del cliente", critical: true },
            { text: "Crear propuesta de valor clara", critical: false },
            { text: "Validar que el nicho tiene capacidad de pago", critical: true }
        ];

        return {
            day: day,
            block: block,
            blockName: blocks[block].name,
            title: `Título del día ${day}`,
            objective: `Objetivo del día ${day}`,
            tasks: tasks,
            expectedResult: `Resultado esperado del día ${day}`,
            tools: ["Notion/Airtable", "Google Docs", "Herramienta de automatización"]
        };
    }
}

class EscapeDigitalData {
    getDay(day) {
        // Datos simplificados para el ejemplo
        const phases = {
            1: { name: "DESINTOXICACIÓN INICIAL", days: 10 },
            2: { name: "REFORZAMIENTO", days: 10 },
            3: { name: "CONSOLIDACIÓN", days: 10 }
        };

        let phase = 1;
        let phaseDay = day;
        for (let p = 1; p <= 3; p++) {
            if (day <= phases[p].days) {
                phase = p;
                break;
            }
            day -= phases[p].days;
        }

        const actions = [
            { text: "Borrar app de consumo del móvil", time: "5 min", critical: true },
            { text: "Lista 3 actividades productivas de reemplazo", time: "10 min", critical: true },
            { text: "Ejecutar 1 acción productiva", time: "15 min", critical: true }
        ];

        return {
            day: day,
            phase: phase,
            phaseName: phases[phase].name,
            title: `Título del día ${day}`,
            actions: actions,
            bannedApps: ["Instagram", "TikTok", "X/Twitter"],
            youtubeLimit: phase === 1 ? "30 min PC" : "30 min PC",
            focusTime: "30-45 min"
        };
    }
}

// Inicializar la aplicación unificada
document.addEventListener('DOMContentLoaded', () => {
    new SistemaProductividadExtrema();
});