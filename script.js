// Generate dynamic form based on number of processes
document.getElementById('generateForm').addEventListener('click', function() {
    const numProcesses = parseInt(document.getElementById('numProcesses').value);
    if (numProcesses <= 0) return;

    const processInputs = document.getElementById('processInputs');
    processInputs.innerHTML = ''; // Clear previous inputs
    

    for (let i = 0; i < numProcesses; i++) {
        const label = document.createElement('label');
        label.innerHTML = `Enter Burst Time for Process P${i + 1}:`;
        processInputs.appendChild(document.createElement('br'));
        const input = document.createElement('input');
        input.type = 'number';
        input.placeholder = `Burst time for P${i + 1}`;
        input.className = 'burstTimeInput';
        input.required = true;

        processInputs.appendChild(label);
        processInputs.appendChild(input);
    }

    document.getElementById('inputForm').style.display = 'block';
});

// Round Robin CPU Scheduling Calculation
document.getElementById('inputForm').addEventListener('submit', function(event) {
    event.preventDefault();

    const burstTimes = Array.from(document.getElementsByClassName('burstTimeInput'))
                            .map(input => parseInt(input.value));
    const quantum = parseInt(document.getElementById('quantum').value);

    const n = burstTimes.length;
    const waitingTimes = Array(n).fill(0);
    const turnaroundTimes = Array(n).fill(0);
    let remainingTimes = [...burstTimes];
    let executionOrder = [];

    let time = 0;
    let done = false;

    // Gantt chart data
    const ganttChart = [];

    while (!done) {
        done = true;
        for (let i = 0; i < n; i++) {
            if (remainingTimes[i] > 0) {
                done = false; // There's still a process to execute

                if (remainingTimes[i] > quantum) {
                    time += quantum;
                    remainingTimes[i] -= quantum;
                    executionOrder.push(`P${i + 1} (${quantum})`);
                    ganttChart.push({ process: `P${i + 1}`, time: quantum });
                } else {
                    time += remainingTimes[i];
                    executionOrder.push(`P${i + 1} (${remainingTimes[i]})`);
                    ganttChart.push({ process: `P${i + 1}`, time: remainingTimes[i] });
                    waitingTimes[i] = time - burstTimes[i];
                    remainingTimes[i] = 0;
                    turnaroundTimes[i] = time; // Turnaround time is the time process finishes
                }
            }
        }
    }

    // Calculate average waiting time and turnaround time
    const avgWaitingTime = waitingTimes.reduce((acc, time) => acc + time, 0) / n;
    const avgTurnaroundTime = turnaroundTimes.reduce((acc, time) => acc + time, 0) / n;

    // Display results
    displayGanttChart(ganttChart);
    document.getElementById('waitingTimes').innerText = waitingTimes.map((time, index) => `P${index + 1}: ${time}ms`).join(', ');
    document.getElementById('turnaroundTimes').innerText = turnaroundTimes.map((time, index) => `P${index + 1}: ${time}ms`).join(', ');
    document.getElementById('avgWaitingTime').innerText = `Average Waiting Time: ${avgWaitingTime.toFixed(2)}ms`;
    document.getElementById('avgTurnaroundTime').innerText = `Average Turnaround Time: ${avgTurnaroundTime.toFixed(2)}ms`;
    document.getElementById('result').style.display = 'block';
});

// Function to display the Gantt chart
function displayGanttChart(ganttChart) {
    const chartDiv = document.getElementById('ganttChart');
    chartDiv.innerHTML = '';

    ganttChart.forEach(block => {
        const ganttBlock = document.createElement('div');
        ganttBlock.className = 'gantt-block';
        ganttBlock.style.width = `${block.time * 30}px`; // Adjust this value based on your scale
        ganttBlock.innerText = block.process;

        const timeLabel = document.createElement('span');
        timeLabel.innerText = ` (${block.time}ms)`;
        ganttBlock.appendChild(timeLabel);

        chartDiv.appendChild(ganttBlock);
    });
}