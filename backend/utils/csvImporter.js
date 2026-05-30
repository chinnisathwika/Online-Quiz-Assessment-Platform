const fs = require('fs');
const csv = require('csv-parser');


const parseQuestionsCSV = (filePath) => {
  return new Promise((resolve, reject) => {
    const questions = [];
    let lineCount = 0;

    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (row) => {
        lineCount++;
        const { questionText, option1, option2, option3, option4, correctOption, explanation } = row;

        // Validation
        if (!questionText || !option1 || !option2 || !option3 || !option4 || !correctOption) {
          return reject(new Error(`Row ${lineCount} is missing required fields. Ensure questionText, option1, option2, option3, option4, and correctOption are populated.`));
        }

        const correctIndex = parseInt(correctOption, 10) - 1; // Convert 1-4 to 0-3 index
        if (isNaN(correctIndex) || correctIndex < 0 || correctIndex > 3) {
          return reject(new Error(`Row ${lineCount}: 'correctOption' must be an integer between 1 and 4. Received: ${correctOption}`));
        }

        questions.push({
          questionText: questionText.trim(),
          options: [option1.trim(), option2.trim(), option3.trim(), option4.trim()],
          correctOption: correctIndex,
          explanation: explanation ? explanation.trim() : ''
        });
      })
      .on('end', () => {
        if (questions.length === 0) {
          reject(new Error('The CSV file is empty or formatted incorrectly. Make sure column names match precisely.'));
        } else {
          resolve(questions);
        }
      })
      .on('error', (error) => {
        reject(error);
      });
  });
};

module.exports = { parseQuestionsCSV };
