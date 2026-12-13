<template>
  <!-- Example custom page for web deployments. It's just a vue page. -->
  <GenericPage noPageContent="true">
    <div class="pageContent">
      <Logo style="width: 600px; margin: 25px;"/>
    </div>
    <div class="pageContent">
      <div class='textContent'>
        <h2>About this site</h2>
        <p>
          This is a self-hosted web build of <a href='https://github.com/GiovanH/unofficial-homestuck-collection'>The Unofficial Homestuck Collection</a>, a desktop collection of Homestuck and its related works.
        </p>
        <p>
          ...
        </p>
      </div>
    </div>
  </GenericPage>
</template>

<script>
export default {
  title: () => "About this site"
}
</script>

<style scoped lang="scss">
  .pageFrame {
    p {
      display: block;
      margin-block-start: 1em;
      margin-block-end: 1em;
    }
    p, dd { font-weight: normal; }
    .pageContent { margin-bottom: 1em; }
    .textContent { width: 600px; max-width: 100%; }
    dt { font-weight: bold; }
    dd { padding-bottom: 1em; }
  }
</style>
