
// ==========================================
// 1. GET HTML ELEMENTS
// ==========================================

const noteForm = document.getElementById("noteForm");
const noteTitle = document.getElementById("noteTitle");
const noteSubject = document.getElementById("noteSubject");
const noteContent = document.getElementById("noteContent");

const notesContainer = document.getElementById("notesContainer");
const archiveContainer = document.getElementById("archiveContainer");

const totalNotes = document.getElementById("totalNotes");
const totalSubjects = document.getElementById("totalSubjects");
const totalArchived = document.getElementById("totalArchived");

const wordCount = document.getElementById("wordCount");

const searchInput = document.getElementById("searchInput");
const filterSubject = document.getElementById("filterSubject");

const formHeading = document.getElementById("formHeading");
const saveBtn = document.getElementById("saveBtn");
const cancelBtn = document.getElementById("cancelBtn");


// ==========================================
// 2. CREATE NOTES ARRAY
// ==========================================

let notes = JSON.parse(localStorage.getItem("notes")) || [];

let editingNoteId = null;


// Support notes created by older versions

notes.forEach(note => {
    if (note.archived === undefined) {
        note.archived = false;
    }
});


// ==========================================
// 3. SAVE NOTES TO LOCAL STORAGE
// ==========================================

function saveNote() {
    localStorage.setItem("notes", JSON.stringify(notes));
}


// ==========================================
// 4. WORD COUNT FUNCTION
// ==========================================

function countWords(text) {

    if (text.trim() === "") {
        return 0;
    }

    return text.trim().split(/\s+/).length;
}


// Update word count while typing

noteContent.addEventListener("input", function() {
    wordCount.textContent = countWords(noteContent.value);
});


// ==========================================
// 5. CREATE NOTE CARD
// ==========================================

function createNoteCard(note, isArchived = false) {

    const card = document.createElement("div");
    card.className = "note-card";

    const title = document.createElement("h3");
    title.textContent = note.title;

    const subject = document.createElement("span");
    subject.className = "note-subject";
    subject.textContent = note.subject;

    const content = document.createElement("p");
    content.className = "note-content";
    content.textContent = note.content;

    const words = document.createElement("p");
    words.className = "note-date";
    words.textContent = "Word Count: " + countWords(note.content);

    const date = document.createElement("p");
    date.className = "note-date";
    date.textContent = "📅 " + new Date(note.date).toLocaleString();

    const buttons = document.createElement("div");
    buttons.className = "note-buttons";


    if (isArchived) {

        // Restore button

        const restoreBtn = document.createElement("button");
        restoreBtn.textContent = "Restore";
        restoreBtn.className = "restore-btn";
        restoreBtn.dataset.action = "restore";
        restoreBtn.dataset.id = note.id;

        // Permanent delete button

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete Permanently";
        deleteBtn.className = "delete-btn";
        deleteBtn.dataset.action = "delete";
        deleteBtn.dataset.id = note.id;

        buttons.appendChild(restoreBtn);
        buttons.appendChild(deleteBtn);

    } else {

        // Edit button

        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.className = "edit-btn";
        editBtn.dataset.action = "edit";
        editBtn.dataset.id = note.id;

        // Archive button

        const archiveBtn = document.createElement("button");
        archiveBtn.textContent = "Archive";
        archiveBtn.className = "delete-btn";
        archiveBtn.dataset.action = "archive";
        archiveBtn.dataset.id = note.id;

        buttons.appendChild(editBtn);
        buttons.appendChild(archiveBtn);
    }


    card.appendChild(title);
    card.appendChild(subject);
    card.appendChild(content);
    card.appendChild(words);
    card.appendChild(date);
    card.appendChild(buttons);

    return card;
}


// ==========================================
// 6. DISPLAY ACTIVE NOTES
// ==========================================

function displayNotes() {

    notesContainer.innerHTML = "";

    const searchText = searchInput
        ? searchInput.value.toLowerCase().trim()
        : "";

    const selectedSubject = filterSubject
        ? filterSubject.value
        : "";


    let activeNotes = notes
        .filter(note => !note.archived)
        .filter(note => {

            const matchesSearch =
                note.title.toLowerCase().includes(searchText) ||
                note.content.toLowerCase().includes(searchText) ||
                note.subject.toLowerCase().includes(searchText);

            const matchesSubject =
                selectedSubject === "" ||
                note.subject === selectedSubject;

            return matchesSearch && matchesSubject;
        })
        .sort((a, b) => new Date(b.date) - new Date(a.date));


    if (activeNotes.length === 0) {

        notesContainer.innerHTML = `
            <div class="empty-message">
                <h3>No Notes Available 📭</h3>
                <p>Start by adding your first note!</p>
            </div>
        `;

    }


    activeNotes.forEach(function(note) {

        const card = createNoteCard(note);

        notesContainer.appendChild(card);

    });


    displayArchive();
    updateStatistics();
}


// ==========================================
// 7. DISPLAY ARCHIVED NOTES
// ==========================================

function displayArchive() {

    archiveContainer.innerHTML = "";

    const archivedNotes = notes
        .filter(note => note.archived)
        .sort((a, b) => new Date(b.date) - new Date(a.date));


    if (archivedNotes.length === 0) {

        archiveContainer.innerHTML = `
            <div class="empty-message">
                <h3>No Archived Notes 📭</h3>
                <p>Your archived notes will appear here.</p>
            </div>
        `;

    }


    archivedNotes.forEach(function(note) {

        const card = createNoteCard(note, true);

        archiveContainer.appendChild(card);

    });

}


// ==========================================
// 8. UPDATE DASHBOARD STATISTICS
// ==========================================

function updateStatistics() {

    const activeNotes = notes.filter(note => !note.archived);

    const archivedNotes = notes.filter(note => note.archived);

    totalNotes.textContent = activeNotes.length;


    const subjects = [...new Set(
        activeNotes.map(note => note.subject)
    )];

    totalSubjects.textContent = subjects.length;

    totalArchived.textContent = archivedNotes.length;

}


// ==========================================
// 9. ADD OR UPDATE NOTE
// ==========================================

noteForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = noteTitle.value.trim();
    const subject = noteSubject.value;
    const content = noteContent.value.trim();


    if (title === "" || subject === "" || content === "") {

        alert("Please fill in all the fields!");

        return;
    }


    // EDIT EXISTING NOTE

    if (editingNoteId !== null) {

        const note = notes.find(
            note => note.id === editingNoteId
        );

        if (note) {

            note.title = title;
            note.subject = subject;
            note.content = content;
            note.updatedAt = new Date().toISOString();

            alert("Note updated successfully!");

        }

        editingNoteId = null;

    }


    // ADD NEW NOTE

    else {

        const newNote = {

            id: Date.now(),

            title: title,

            content: content,

            subject: subject,

            date: new Date().toISOString(),

            archived: false

        };

        notes.push(newNote);

        alert("Note added successfully!");

    }


    saveNote();

    displayNotes();

    noteForm.reset();

    wordCount.textContent = "0";

    formHeading.textContent = "Add a New Note";

    saveBtn.textContent = "Save Note";

});


// ==========================================
// 10. EDIT, ARCHIVE, RESTORE AND DELETE
// ==========================================

function handleNoteAction(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) {
        return;
    }

    const action = button.dataset.action;

    const id = Number(button.dataset.id);

    const note = notes.find(note => note.id === id);

    if (!note) {
        return;
    }


    // EDIT NOTE

    if (action === "edit") {

        editingNoteId = id;

        noteTitle.value = note.title;
        noteSubject.value = note.subject;
        noteContent.value = note.content;

        wordCount.textContent = countWords(note.content);

        formHeading.textContent = "Edit Your Note";

        saveBtn.textContent = "Update Note";

        document.getElementById("addNote").scrollIntoView({
            behavior: "smooth"
        });

    }


    // ARCHIVE NOTE

    else if (action === "archive") {

        const confirmArchive = confirm(
            "Are you sure you want to archive this note?"
        );

        if (confirmArchive) {

            note.archived = true;

            saveNote();

            displayNotes();

            alert("Note moved to Archive!");

        }

    }


    // RESTORE NOTE

    else if (action === "restore") {

        note.archived = false;

        saveNote();

        displayNotes();

        alert("Note restored successfully!");

    }


    // PERMANENTLY DELETE NOTE

    else if (action === "delete") {

        const confirmDelete = confirm(
            "Are you sure you want to permanently delete this note?"
        );

        if (confirmDelete) {

            notes = notes.filter(
                item => item.id !== id
            );

            saveNote();

            displayNotes();

            alert("Note permanently deleted!");

        }

    }

}


// Event listeners for note cards

notesContainer.addEventListener("click", handleNoteAction);

archiveContainer.addEventListener("click", handleNoteAction);


// ==========================================
// 11. SEARCH NOTES
// ==========================================

if (searchInput) {

    searchInput.addEventListener("input", displayNotes);

}


// ==========================================
// 12. FILTER NOTES BY SUBJECT
// ==========================================

if (filterSubject) {

    filterSubject.addEventListener("change", displayNotes);

}


// ==========================================
// 13. CANCEL EDITING
// ==========================================

noteForm.addEventListener("reset", function() {

    editingNoteId = null;

    formHeading.textContent = "Add a New Note";

    saveBtn.textContent = "Save Note";

    wordCount.textContent = "0";

});


// ==========================================
// 14. INITIALIZE WEBSITE
// ==========================================

saveNote();

displayNotes();

wordCount.textContent = "0";
