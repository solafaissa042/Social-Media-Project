const urlParams = new URLSearchParams(window.location.search);
const userid = urlParams.get("userid");

getUserPosts();
function getUserPosts() {
  loader(true);
  axios
    .get(`${URL}/users/${userid}/posts`)
    .then((response) => {
      loader(false);
      const posts = response.data.data;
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
              <img src=${profile_image} alt="username"
              class="rounded-circle border border-3 mx-2" style="width:50px; height:50px;">
              <div>
                  <h5>${post.author.username}</h5>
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

        document.getElementById("user-posts").innerHTML += content;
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
    })
    .catch((error) => {
      const message = error.response.data.message;
      ShowAlert(message, "danger");
      loader(false);
    });
}

function getProfile() {
  loader(true);
  axios
    .get(`${URL}/users/${userid}`)
    .then((response) => {
      const user = response.data.data;
      document.getElementById("email").innerHTML = user.email;
      document.getElementById("username").innerHTML = user.username;
      document.getElementById("name").innerHTML = user.name;
      document.getElementById("posts-count").innerHTML = user.posts_count;
      document.getElementById("comments-count").innerHTML = user.comments_count;
      if (typeof user.profile_image == "object") {
        document.getElementById("header-img").src = "./user.svg";
      } else {
        document.getElementById("header-img").src = user.profile_image;
      }
    })
    .catch((error) => {
      const message = error.response.data.message;
      ShowAlert(message, "danger");
      loader(false);
    });
}

getProfile();
