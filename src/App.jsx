import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import './App.css';
import { loadTasks, loadTitle, saveTasks, saveTitle } from './storage';

const documentHeight = () => {
  const doc = document.documentElement;
  doc.style.setProperty("--doc-height", `${window.innerHeight}px`);
}
window.addEventListener("resize", documentHeight);
documentHeight();

const setTimeFormat = (yyyy, mm, dd, hh, ms) => {
  let format = `${yyyy}/`;
  if (mm < 10) {
    format += `0${mm}/`;
  } else {
    format += `${mm}/`;
  }
  if (dd < 10) {
    format += `0${dd} `;
  } else {
    format += `${dd} `;
  }
  if (hh < 10) {
    format += `0${hh}:`;
  } else {
    format += `${hh}:`;
  }
  if (ms < 10) {
    format += `0${ms}`;
  } else {
    format += `${ms}`;
  }
  return format;
}

function TaskBox({ task, id, handleTaskCheck, handleTaskDel, handleTaskTag, handleTaskX, handleTaskWord }) {
  const boxRef = useRef(null);
  // Buttons switch between normal and trash look only after the 600ms fade-out.
  const [trashButtons, setTrashButtons] = useState(task.del);
  useEffect(() => {
    const timer = setTimeout(() => setTrashButtons(task.del), 600);
    return () => clearTimeout(timer);
  }, [task.del]);
  // A task restored from storage that is in the trash starts hidden (ALL view).
  useLayoutEffect(() => {
    if (task.del) boxRef.current.classList.add('visuallyhidden', 'hidden');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const normalDisplay = trashButtons ? "none" : "flex";
  const trashDisplay = trashButtons ? "flex" : "none";
  return (
    <>
      <div
        ref={boxRef}
        id={`taskbox${id}`}
        className={task.tag ? "box importanttag" : "box"}
        style={{ opacity: task.val ? 0.6 : 1 }}>
        <div className="checkarea">
          <input type="checkbox" id={`check${id}`} className="checkboxarea" checked={task.val} onChange={handleTaskCheck}/>
          <label htmlFor={`check${id}`} className="undo"><i className="fa fa-square" aria-hidden="true"></i></label>
          <label htmlFor={`check${id}`} className="isdo"><i className="fa fa-check-square" aria-hidden="true"></i></label>
        </div>
        <div className="taskarea">
          <input 
            type="text" 
            id={`task-input${id}`} 
            className="task-input"
            value={task.word}
            onChange={(e) => handleTaskWord(e.target.value)}
            style={{ textDecoration: task.val ? "line-through" : "none" }}
            placeholder="New event"
            spellCheck="false"
          />
          <p id={`task-time${id}`} className="task-time">{task.time}</p>
        </div>
        <input type="checkbox" id={`task-del${id}`} className="checkboxarea" checked={task.del} onChange={handleTaskDel} />
        <label htmlFor={`task-del${id}`} id={`btn-del${id}`} className="btn-task del" style={{ display: normalDisplay }}><i className="fa fa-trash" aria-hidden="true"></i></label>
        <label htmlFor={`task-del${id}`} id={`btn-red${id}`} className="btn-task redo" style={{ display: trashDisplay }}><i className="fa fa-reply" aria-hidden="true"></i></label>
        <button id={`task-tag${id}`} className={task.tag ? "btn-task tag important" : "btn-task tag"} onClick={handleTaskTag} style={{ display: normalDisplay }}><i className="fa fa-star" aria-hidden="true"></i></button>
        <button id={`task-x${id}`} className="btn-task delx" onClick={handleTaskX} style={{ display: trashDisplay }}><i className="fa fa-times" aria-hidden="true"></i></button>
      </div>
    </>
  )
}

TaskBox.propTypes = {
  task: PropTypes.shape({
    id: PropTypes.number.isRequired,
    word: PropTypes.string.isRequired,
    time: PropTypes.string.isRequired,
    val: PropTypes.bool.isRequired,
    del: PropTypes.bool.isRequired,
    tag: PropTypes.bool.isRequired,
  }).isRequired,
  id: PropTypes.number.isRequired,
  handleTaskCheck: PropTypes.func.isRequired,
  handleTaskDel: PropTypes.func.isRequired,
  handleTaskTag: PropTypes.func.isRequired,
  handleTaskX: PropTypes.func.isRequired,
  handleTaskWord: PropTypes.func.isRequired,
};

const newTask = (id) => {
  const date = new Date();
  const time = setTimeFormat(date.getFullYear(), date.getMonth() + 1, date.getDate(), date.getHours(), date.getMinutes());
  return { id, word: "", time, val: false, del: false, tag: false };
}

function App() {
  const [title, setTitle] = useState(() => loadTitle("Hello TODO!"));
  const [tasks, setTasks] = useState(() => loadTasks(() => [newTask(0)]));

  useEffect(() => saveTasks(tasks), [tasks]);
  useEffect(() => saveTitle(title), [title]);

  // changes: an object of fields, or a function (task) => fields
  function updateTask(id, changes) {
    setTasks(prev => prev.map((task) => (
      task.id === id
        ? { ...task, ...(typeof changes === "function" ? changes(task) : changes) }
        : task
    )));
  }

  function handleTaskCheck(id) {
    // Finishing a task also un-stars it.
    updateTask(id, (task) => ({ val: !task.val, tag: task.val ? task.tag : false }));
  }

  function handleTaskDel(id) {
    displayHide(id);
    updateTask(id, (task) => ({ del: !task.del }));
  }

  function handleTaskTag(id) {
    updateTask(id, (task) => ({ tag: !task.tag }));
  }

  function handleTaskX(id) {
    displayHide(id);
    // Remove after the fade-out so the box is still mounted while it animates.
    setTimeout(() => updateTask(id, { id: -1 }), 600);
  }

  function handleTaskWord(id, word) {
    updateTask(id, { word });
  }

  function handleTaskAdd() {
    setTasks(prev => [...prev, newTask(prev.length)]);

    /*
    fetch("http://localhost:5173/task", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        word: "",
        time: nowtime,
        val: false,
        del: false,
        tag: false,
      }),
    }).then(() => {
      const newTasks = [...tasks];
      newTasks.push({ word: "", time: nowtime, val: false, del: false, tag: false });
      setTasks(newTasks);
    });
    */
  }
  

  function handleSelect(e) {
    const selected = document.getElementById("selected");
    const task_all = tasks.filter((task) => (task.del == false));
    const task_tag = tasks.filter((task) => (task.tag == true && task.del == false));
    const task_untag = tasks.filter((task) => (task.tag == false && task.del == false));
    const task_undo = tasks.filter((task) => (task.val == false && task.del == false));
    const task_done = tasks.filter((task) => (task.val == true && task.del == false));
    const task_del = tasks.filter((task) => (task.del == true && task.id >= 0));
    switch (e.target.value) {
      case "all":
        selected.innerHTML = "ALL";
        showSelect(task_all, [task_del]);
        document.getElementById("taskadd").disabled = false;
        break;
      case "tagged":
        selected.innerHTML = "STARRED";
        showSelect(task_tag, [task_untag, task_del]);
        document.getElementById("taskadd").disabled = true;
        break;
      case "undone":
        selected.innerHTML = "UNDONE";
        showSelect(task_undo, [task_done, task_del]);
        document.getElementById("taskadd").disabled = true;
        break;
      case "done":
        selected.innerHTML = "DONE";
        showSelect(task_done, [task_undo, task_del]);
        document.getElementById("taskadd").disabled = true;
        break;
      case "deleted":
        selected.innerHTML = "TRASH";
        showSelect(task_del, [task_all]);
        document.getElementById("taskadd").disabled = true;
        break;
      default:
        return;
    }
  }

  const showTask = tasks.filter((task) => (task.id >= 0)).map((task) => (
    <TaskBox 
      key={"task"+task.id}
      task={task} 
      id={task.id} 
      handleTaskCheck={() => handleTaskCheck(task.id)} 
      handleTaskDel={() => handleTaskDel(task.id)} 
      handleTaskTag={() => handleTaskTag(task.id)}
      handleTaskX={() => handleTaskX(task.id)}
      handleTaskWord={(word) => handleTaskWord(task.id, word)}
    />
  ));

  function displayHide(id) {
    let box = document.getElementById(`taskbox${id}`);
    if (!box.classList.contains('hidden visuallyhidden')) {
      let boxopc = box.style.opacity;
      document.documentElement.style.setProperty("--taskbox-opc", `${boxopc}`);
      box.classList.add('visuallyhidden');  
      setTimeout(function () {
        box.classList.add('hidden');
      }, 600);
    }
  }

  function showSelect(showTasks, hideTasks) {
    // hide
    let isHidden = false;
    hideTasks.forEach((hidetask) => {
      hidetask.forEach((task) => {
        isHidden = true;
        displayHide(task.id);
      });
    });
    // show
    let showDelay = isHidden ? 600 : 0;
    showTasks.forEach((task) => {
      let box = document.getElementById(`taskbox${task.id}`);
      if (box.classList.contains('hidden')) {
        if (task.val == true) {
          document.documentElement.style.setProperty("--taskbox-opc", "0.6");
        } else {
          document.documentElement.style.setProperty("--taskbox-opc", "1");
        }
        setTimeout(function () {
          box.classList.remove('hidden');
          box.classList.remove('visuallyhidden');
        }, showDelay);
      }
    });
  }

  return (
    <>
      <div className="App">
        <input 
          type="text" 
          className="title" 
          placeholder="Hello TODO!"
          value={title} 
          onChange={(e) => setTitle(e.target.value)}
          title="Tap to edit the title"
          spellCheck="false" />
        <div className="boxs">
          {showTask}
        </div>
        <button 
          id="taskadd" 
          onClick={handleTaskAdd}><i className="fa fa-plus-square" aria-hidden="true"></i>
        </button>
        <input type="checkbox" id="barsinput" className="checkboxarea" />
        <div className="bars">
          <label htmlFor="barsinput"><i className="fa fa-bars"></i></label>
          <div className="select">
            <label htmlFor="selectid"><p id="selected">ALL</p></label>
            <select id="selectid" onChange={(e) => handleSelect(e)}>
              <option value="all">ALL</option>
              <option value="tagged">STARRED</option>
              <option value="undone">UNDONE</option>
              <option value="done">DONE</option>
              <option value="deleted">TRASH</option>
            </select>
          </div>
        </div>
        <div className="foot">
          <a href="https://github.com/r09521516/todo.git">Designed by Lei</a>
        </div>
      </div>
    </>
  )
}

export default App
