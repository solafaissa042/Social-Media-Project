const urlParams = new URLSearchParams(window.location.search);
const id = urlParams.get("postId");

function getPost() {
  loader(true);
  axios
    .get(`${URL}/posts/${id}`)
    .then((response) => {
      loader(false);
      const post = response.data.data;
      const comments = post.comments;
      const author = post.author;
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
    <div id="user-post" class=" mt-5">
      <h2>
        <span id="username-span"></span>'s Post
      </h2>
      <div class="card shadow my-4">
        <div class="card-header d-flex align-items-center">
          <img src="${profile_image}" onclick="userClicked(${author.id})" alt="username"
          class="rounded-circle border border-3 mx-2" style="cursor:pointer; width:50px; height:50px;">
          <div>
            <h5 onclick="userClicked(${author.id})" style="cursor:pointer;">${author.username}</h5>
            <h6 class="text-secondary mt-1">${post.created_at}</h6>
          </div>
          <div style="display:flex; justify-content:end; width:100%;">
            ${editbtnContent}
          </div>
        </div>
        <div class="card-body">
          <h5>${postTitle}</h5>
          <p>${post.body}</p>
          <div>${img}</div>
          <hr>
          <div>
            <i class="bi bi-pen"></i>
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-pen" viewBox="0 0 16 16">
              <path d="m13.498.795.149-.149a1.207 1.207 0 1 1 1.707 1.708l-.149.148a1.5 1.5 0 0 1-.059 2.059L4.854 14.854a.5.5 0 0 1-.233.131l-4 1a.5.5 0 0 1-.606-.606l1-4a.5.5 0 0 1 .131-.232l9.642-9.642a.5.5 0 0 0-.642.056L6.854 4.854a.5.5 0 1 1-.708-.708L9.44.854A1.5 1.5 0 0 1 11.5.796a1.5 1.5 0 0 1 1.998-.001m-.644.766a.5.5 0 0 0-.707 0L1.95 11.756l-.764 3.057 3.057-.764L14.44 3.854a.5.5 0 0 0 0-.708z"/>
            </svg>
            <span>(${post.comments_count}) comments</span>
            <span id="postTags-${post.id}">
                    
            </span>
          </div>
        </div>
      </div>
      <div id="comments" class="my-3">
      </div>
    </div>

   
  
  <div class="input-group mb-3" id="addComment">
    <input id="commentInput" type="text" class="form-control" placeholder="Add a new comment here" />
    <button class="btn btn-outline-primary" type="button" onclick="addComment()">send</buton>
  </div>
  
  `;
      document.getElementById("user1").innerHTML = content;
      document.getElementById("username-span").innerHTML = author.username;
      const postid = `postTags-${post.id}`;
      let tags = "";
      const postTags = post.tags;
      for (tag of postTags) {
        tags = `<button class="btn btn-sm rounded bg-secondary text-light">
              ${tag.name}
            </button>`;
      }
      document.getElementById(postid).innerHTML += tags;

      let commentsContent = "";
      for (comment of comments) {
        let comment_image = "";
        const comment_img = comment.author.profile_image;
        if (typeof comment_img == "object") {
          comment_image = "./user.svg";
        } else {
          comment_image = comment.author.profile_image;
        }
        commentsContent = `
        <div class="p-3" style="background-color: rgb(202, 202, 202);">
          <div> 
            <img src="${comment_image}" class="rounded-circle" style="width: 40px; height:40px;" alt="">
            <b>${comment.author.username}</b>
          </div>
          <div>${comment.body}</div>
        </div>
        
      `;
        document.getElementById("comments").innerHTML += commentsContent;
      }
    })
    .catch((error) => {
      const message = error.response.data.message;
      ShowAlert(message, "danger");
      loader(false);
    });
}

getPost();
let token = localStorage.getItem("token");

function addComment() {
  let commentBody = document.getElementById("commentInput").value;
  let token = localStorage.getItem("token");
  loader(true);
  axios
    .post(
      `${URL}/posts/${id}/comments`,
      {
        body: commentBody,
      },
      {
        headers: {
          authorization: `Bearer ${token}`,
        },
      }
    )
    .then((response) => {
      loader(false);
      getPost();
      ShowAlert("The coment has been created successfully", "success");
    })
    .catch((error) => {
      console.log(error.response.data.message);
      const message = error.response.data.message;
      ShowAlert(message, "danger");
      loader(false);
    });
}
