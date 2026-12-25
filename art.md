---
image: https://res.cloudinary.com/dtml8icqh/image/upload/w_1200/v1760783581/Library_faj3p9.png
layout: gallery
title: Art gallery
description: Digital paintings, Blender scenes and fractal art by Adithya Jayan.
permalink: /art/
instagram:
  - id: CE_3riaAY8x
    title: IEEE animations
    caption: Recruitment results for IEEE NITK. My brother created the middle animation.
  - id: CESC2N-A4rn
    title: MFL Stars
    caption: A farewell to our final-year football league players, made with Harikumar.
  - id: CEY6x_mAnb6
    title: Creative Aura
    caption: I designed and created all the digital artwork and animation for Creative Aura’s website, including the blue and white 3D characters and the looping header animations on every page. I also created 3D artwork and animations for Instagram.
    website: https://www.creativeaura.in/
---
<section class="instagram">
  <h2>More on Instagram</h2>
  <div class="posts">
    {% for post in page.instagram %}
    <article>
      <div class="post-preview">
        <iframe tabindex="-1" title="{{ post.title }} on Instagram" src="https://www.instagram.com/p/{{ post.id }}/embed/" loading="lazy" allowfullscreen></iframe>
      </div>
      <h3><a href="https://www.instagram.com/p/{{ post.id }}/">{{ post.title }} ↗</a></h3>
      <p class="caption">{{ post.caption }}</p>
      {% if post.website %}
      <a class="under caption" href="{{ post.website }}" rel="noreferrer">See the animations in context ↗</a>
      {% endif %}
    </article>
    {% endfor %}
  </div>
</section>
