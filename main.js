const URL = "https://tarmeezacademy.com/api/v1";
setupUI();

function setupUI() {
  const token = localStorage.getItem("token");
  const user = getCurrentUser();

  let image = "";
  if (user != null) {
    image = user.profile_image;
  }

  if (token == null) {
    let content = `
    
    <button type="button" data-bs-toggle="modal" data-bs-target="#LoginModal" class="btn btn-outline-light text-dark mx-2">Login</button>
    <button type="button" data-bs-toggle="modal" data-bs-target="#RegisterModal" class="btn btn-outline-light text-dark">Register</button>
    
   
    `;
    if (document.getElementById("postButton") != null) {
      let postButton = ``;
      document.getElementById("postButton").innerHTML = postButton;
    }

    document.getElementById("setup").innerHTML = content;
  } else {
    let content = `
    <img src='${image}' alt="profile-pic" class="rounded-circle" style="width:40px;height:40px;">
    <p id="nav-username" style="margin:0;">@solafa</p>
    <button type="button" class="btn btn-outline-light text-dark" onclick="logoutbtnclicked()" >Logout</button>
    `;
    if (document.getElementById("postButton") != null) {
      let postButton = `
      <div class="bg-danger" id="addbutton" data-bs-toggle="modal" data-bs-target="#CreatePostModal">+</div>
      `;
      document.getElementById("postButton").innerHTML = postButton;
    }

    document.getElementById("setup").innerHTML = content;

    document.getElementById("nav-username").innerHTML = user.username;
  }
}

function getCurrentUser() {
  let user = null;
  const storageUser = localStorage.getItem("user");
  if (storageUser != null) {
    user = JSON.parse(storageUser);
  } /* else {
    user = "";
  } */
  return user;
}

let currentPage = 1;
let lastPage = 1;
/* infinite scrolling for pagination */
window.addEventListener("scroll", () => {
  const endOfPage =
    window.innerHeight + window.pageYOffset >= document.body.scrollHeight;
  if (endOfPage && currentPage < lastPage) {
    getPosts(currentPage + 1);
    currentPage++;
  }
});
/*=== infinite scrolling for pagination ===*/
if (location.pathname == "/index.html") {
  getPosts();
}

function getPosts(page = 1) {
  loader(true);
  axios.get(`${URL}/posts?limit=4&page=${page}`).then((response) => {
    loader(false);
    const posts = response.data.data;
    lastPage = response.data.meta.last_page;

    for (post of posts) {
      let profile_image = "";
      const pro_img = post.author.profile_image;
      if (typeof pro_img == "object") {
        profile_image = "./user.svg";
      } else {
        profile_image = post.author.profile_image;
      }

      post_img = post.image;
      let img = "";
      if (typeof post_img != "object") {
        img = `<img src="${post_img}" class="w-100" /* style="height:500px;" */ alt="post-pic"> `;
      }

      let postTitle = "";
      if (post.title != null) {
        postTitle = post.title;
      }

      let user = getCurrentUser();
      let isMyPost = user != null && post.author.id == user.id;
      let editbtnContent = "";
      if (isMyPost) {
        editbtnContent = `
        <button class="btn btn-danger mx-2" onclick="deletePost('${encodeURIComponent(
          JSON.stringify(post)
        )}')">delete</button>
        <button class="btn btn-secondary" onclick="editPost('${encodeURIComponent(
          JSON.stringify(post)
        )}')">edit</button>
        `;
      }

      let content = `
      <div class="card shadow my-4">
          <div class="card-header d-flex align-items-center">
            <img src=${profile_image} onclick="userClicked(${post.author.id})" alt="username"
            class="rounded-circle border border-3 mx-2" style="width:50px; height:50px; cursor:pointer;">
            <div>
                <h5 onclick="userClicked(${post.author.id})" style="cursor:pointer;">${post.author.username}</h5>
                <h6 class="text-secondary mt-1">${post.created_at}</h6>
            </div>
            <div style="display:flex; justify-content:end; width:100%;">
              ${editbtnContent}
            </div>
            
          </div>
          <div class="card-body" onclick="postClicked(${post.id})" style="cursor:pointer;">
            <h5>${postTitle}</h5>
            <p>${post.body}</p>
            <div id="img">${img}</div>
            
            <hr>
            <div>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-pen" viewBox="0 0 16 16">
                <path d="m13.498.795.149-.149a1.207 1.207 0 1 1 1.707 1.708l-.149.148a1.5 1.5 0 0 1-.059 2.059L4.854 14.854a.5.5 0 0 1-.233.131l-4 1a.5.5 0 0 1-.606-.606l1-4a.5.5 0 0 1 .131-.232l9.642-9.642a.5.5 0 0 0-.642.056L6.854 4.854a.5.5 0 1 1-.708-.708L9.44.854A1.5 1.5 0 0 1 11.5.796a1.5 1.5 0 0 1 1.998-.001m-.644.766a.5.5 0 0 0-.707 0L1.95 11.756l-.764 3.057 3.057-.764L14.44 3.854a.5.5 0 0 0 0-.708z"/>
                </svg>
                <span>(${post.comments_count}) comments</span>
                <span id="postTags-${post.id}">
                  
                </span>
                
            </div>
          </div>
      </div>
      
      `;

      document.getElementById("posts").innerHTML += content;
      const postid = `postTags-${post.id}`;
      let tags = "";
      const postTags = post.tags;
      for (tag of postTags) {
        tags = `<button class="btn btn-sm rounded bg-secondary text-light">
              ${tag.name}
            </button>`;
      }
      document.getElementById(postid).innerHTML += tags;
    }
  });
}

function loginBtnClicked() {
  const username = document.getElementById("username-inp").value;
  const password = document.getElementById("pwd-inp").value;

  loader(true);
  axios
    .post(`${URL}/login`, {
      username: username,
      password: password,
    })
    .then((response) => {
      loader(false);
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));
      const modal = document.getElementById("LoginModal");
      bootstrap.Modal.getInstance(modal).hide();
      ShowAlert("logged in successfully", "success");
      setupUI();
    })
    .catch((error) => {
      const message = error.response.data.message;
      ShowAlert(message, "danger");
      loader(false);
    });
}

function logoutbtnclicked() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  ShowAlert("logged out successfully", "danger");
  setupUI();
}

function ShowAlert(message, color) {
  const alertPlaceholder = document.getElementById("successAlert");
  const appendAlert = (message, type) => {
    const wrapper = document.createElement("div");
    wrapper.innerHTML = [
      `<div class="alert alert-${type} alert-dismissible" role="alert">`,
      `   <div>${message}</div>`,
      '   <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>',
      "</div>",
    ].join("");

    alertPlaceholder.append(wrapper);
  };

  appendAlert(message, color);
}

function registerBtnClicked() {
  const name = document.getElementById("Reg-name-inp").value;
  const username = document.getElementById("Reg-username-inp").value;
  const password = document.getElementById("Reg-pwd-inp").value;
  const image = document.getElementById("Reg-pic-inp").files[0];

  let formData = new FormData();
  formData.append("name", name);
  formData.append("username", username);
  formData.append("password", password);
  formData.append("image", image);

  loader(true);
  axios
    .post(`${URL}/register`, formData)
    .then((response) => {
      loader(false);
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));
      const modal = document.getElementById("RegisterModal");
      bootstrap.Modal.getInstance(modal).hide();
      ShowAlert("registered successfully", "success");
      setupUI();
      getPosts();
    })
    .catch((error) => {
      loader(false);
      const message = error.response.data.message;
      ShowAlert(message, "danger");
    });
}

function createNewPostClicked() {
  let postId = document.getElementById("post-id").value;
  let isCreate = postId == null || postId == "";

  const token = localStorage.getItem("token");
  const title = document.getElementById("title-inp").value;
  const body = document.getElementById("body-inp").value;
  const image = document.getElementById("img-inp").files[0];

  let formData = new FormData();
  formData.append("title", title);
  formData.append("body", body);
  formData.append("image", image);
  if (isCreate == true) {
    loader(true);
    axios
      .post(`${URL}/posts`, formData, {
        headers: {
          authorization: `Bearer ${token}`,
        },
      })
      .then((response) => {
        loader(false);
        const modal = document.getElementById("CreatePostModal");
        bootstrap.Modal.getInstance(modal).hide();
        ShowAlert("New Post Has Been Created", "success");
      })
      .catch((error) => {
        loader(false);
        const message = error.response.data.message;
        ShowAlert(message, "danger");
      });
  } else {
    formData.append("_method", "put");
    loader(true);
    axios
      .post(`${URL}/posts/${postId}`, formData, {
        headers: {
          authorization: `Bearer ${token}`,
        },
      })
      .then((response) => {
        loader(false);
        const modal = document.getElementById("CreatePostModal");
        bootstrap.Modal.getInstance(modal).hide();
        ShowAlert("the post has been updated successfully", "success");
        getPosts();
      })
      .catch((error) => {
        loader(false);
        const message = error.response.data.message;
        ShowAlert(message, "danger");
      });
  }
}

function postClicked(postId) {
  location = `postDetails.html?postId=${postId}`;
}

function editPost(post) {
  let postobj = JSON.parse(decodeURIComponent(post));
  document.getElementById("post-id").value = postobj.id;
  document.getElementById("title-inp").value = postobj.title;
  document.getElementById("body-inp").value = postobj.body;
  document.getElementById("postModalSubmitBtn").innerHTML = "update";

  document.getElementById("editTitle").innerHTML = "Edit Post";
  let postModal = new bootstrap.Modal(
    document.getElementById("CreatePostModal"),
    {}
  );
  postModal.toggle();
}
function deletePost(post) {
  let postobj = JSON.parse(decodeURIComponent(post));
  document.getElementById("deletePostIdInp").value = postobj.id;
  let postModal = new bootstrap.Modal(
    document.getElementById("DeletePostModal"),
    {}
  );
  postModal.toggle();
}

function addBtnClicked() {
  document.getElementById("post-id").value = "";
  document.getElementById("title-inp").value = "";
  document.getElementById("body-inp").value = "";
  document.getElementById("postModalSubmitBtn").innerHTML = "create";

  document.getElementById("editTitle").innerHTML = "Create A New Post";
  let postModal = new bootstrap.Modal(
    document.getElementById("CreatePostModal"),
    {}
  );
  postModal.toggle();
}

function confirmPostDelete(postid) {
  const post_id = document.getElementById("deletePostIdInp").value;
  const token = localStorage.getItem("token");

  loader(true);
  axios
    .delete(`${URL}/posts/${post_id}`, {
      headers: {
        authorization: `Bearer ${token}`,
      },
    })
    .then((response) => {
      loader(false);
      const modal = document.getElementById("DeletePostModal");
      bootstrap.Modal.getInstance(modal).hide();
      ShowAlert("post has been deleted successfully", "success");
      setupUI();
      getPosts();
    })
    .catch((error) => {
      loader(false);
      const message = error.response.data.error_message;
      ShowAlert(message, "danger");
    });
}

function userClicked(userId) {
  location = `Profile.html?userid=${userId}`;
}

function profileClicked() {
  const user = getCurrentUser();
  const userId = user.id;
  location = `Profile.html?userid=${userId}`;
}

function loader(show = true) {
  if (show) {
    document.getElementById("loader").style.visibility = "visible";
  } else {
    document.getElementById("loader").style.visibility = "hidden";
  }
}
