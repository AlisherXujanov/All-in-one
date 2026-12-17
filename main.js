const jsonInput = prompt("Students JSON:");
const classList = jsonInput ? JSON.parse(jsonInput) : [];
const minGrade = parseInt(prompt("Minimum Grade:"));

function findPassingStudents(students, minGrade) {
  let result = {}
  for (let obj of students) {
    if (obj.grade > minGrade) {
      result[obj.name] = obj.grade
    }
  }
  return result
}

// Call function and format output
let students = findPassingStudents(classList, minGrade)
if (Object.keys(students).length == 0) {
  console.log("No one passed")
} else {
  let keys = Object.keys(students).join(", ")
  console.log(keys)
}
